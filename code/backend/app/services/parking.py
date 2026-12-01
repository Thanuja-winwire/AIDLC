from datetime import timedelta
from decimal import Decimal
from math import ceil

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..models import (ParkingArea, ParkingRecord, Payment, RecordStatus, Reservation, ReservationStatus, Slot,
                      SlotStatus, Tariff, User, Vehicle, utcnow)
from . import AppError, audit, normalize_plate
from .fees import calculate_fee
from .reservations import GRACE, expire_stale


def find_or_create_vehicle(db: Session, plate: str, vehicle_type: str | None, owner_id: int | None = None) -> Vehicle:
    plate = normalize_plate(plate)
    if len(plate) < 2:
        raise AppError(422, "VALIDATION", "Invalid plate")
    vehicle = db.query(Vehicle).filter(Vehicle.plate == plate).first()
    if vehicle is None:
        if not vehicle_type:
            raise AppError(422, "VALIDATION", "Vehicle type is required for an unknown plate")
        vehicle = Vehicle(plate=plate, vehicle_type=vehicle_type, owner_id=owner_id, is_walk_in=owner_id is None)
        db.add(vehicle)
        db.flush()
    return vehicle


def active_tariff(db: Session, vehicle_type: str) -> Tariff:
    t = db.query(Tariff).filter(Tariff.vehicle_type == vehicle_type, Tariff.is_active.is_(True)).first()
    if t is None:
        raise AppError(409, "NO_TARIFF", f"No active tariff configured for {vehicle_type}")
    return t


def _reservation_conflict(db: Session, slot_id: int, vehicle_id: int) -> bool:
    now = utcnow()
    return (db.query(Reservation)
            .filter(Reservation.slot_id == slot_id, Reservation.status == ReservationStatus.ACTIVE,
                    Reservation.vehicle_id != vehicle_id,
                    Reservation.start_time <= now + GRACE, Reservation.end_time > now).first() is not None)


def enter(db: Session, attendant: User, data) -> ParkingRecord:
    expire_stale(db)
    now = utcnow()
    try:
        vehicle = find_or_create_vehicle(db, data.plate, data.vehicle_type)
        if db.query(ParkingRecord).filter(ParkingRecord.vehicle_id == vehicle.id,
                                          ParkingRecord.status == RecordStatus.ACTIVE).first():
            raise AppError(409, "CONFLICT", "Vehicle is already parked")

        res = None
        if data.reservation_id:
            res = db.get(Reservation, data.reservation_id)
            if res is None or res.vehicle_id != vehicle.id:
                raise AppError(404, "NOT_FOUND", "Reservation not found for this vehicle")
            if res.status != ReservationStatus.ACTIVE:
                raise AppError(409, "CONFLICT", "Reservation is not active")
        else:
            res = (db.query(Reservation)
                   .filter(Reservation.vehicle_id == vehicle.id, Reservation.status == ReservationStatus.ACTIVE,
                           Reservation.start_time <= now + GRACE, Reservation.end_time > now)
                   .order_by(Reservation.start_time).first())

        if res is not None:
            slot = db.get(Slot, res.slot_id, with_for_update=True)
        elif data.slot_id:
            slot = db.get(Slot, data.slot_id, with_for_update=True)
            if slot is None:
                raise AppError(404, "NOT_FOUND", "Slot not found")
        else:
            slot = None
            candidates = (db.query(Slot).join(ParkingArea)
                          .filter(Slot.status == SlotStatus.AVAILABLE, Slot.vehicle_type == vehicle.vehicle_type,
                                  ParkingArea.is_active.is_(True)).order_by(Slot.id).all())
            for c in candidates:
                if not _reservation_conflict(db, c.id, vehicle.id):
                    slot = db.get(Slot, c.id, with_for_update=True)
                    break
            if slot is None:
                raise AppError(409, "NO_SLOT", "No available slot for this vehicle type")

        if slot.vehicle_type != vehicle.vehicle_type:
            raise AppError(422, "VALIDATION", "Slot type does not match the vehicle type")
        if not slot.area.is_active:
            raise AppError(409, "CONFLICT", "Parking area is inactive")
        if slot.status != SlotStatus.AVAILABLE:
            raise AppError(409, "CONFLICT", "Slot is not available")
        if res is None and _reservation_conflict(db, slot.id, vehicle.id):
            raise AppError(409, "CONFLICT", "Slot is reserved for another vehicle")

        record = ParkingRecord(vehicle_id=vehicle.id, slot_id=slot.id, reservation_id=res.id if res else None,
                               entry_time=now, entry_attendant_id=attendant.id, status=RecordStatus.ACTIVE,
                               amount_paid=Decimal("0.00"))
        db.add(record)
        slot.status = SlotStatus.OCCUPIED
        if res is not None:
            res.status = ReservationStatus.FULFILLED
        db.flush()
        audit.log(db, attendant.id, "ENTRY", "ParkingRecord", record.id,
                  {"plate": vehicle.plate, "slot_id": slot.id, "reservation_id": res.id if res else None})
        db.commit()
        return record
    except IntegrityError:
        db.rollback()
        raise AppError(409, "CONFLICT", "Vehicle or slot is already occupied")
    except AppError:
        db.rollback()
        raise


def _record_payment(db: Session, record: ParkingRecord, user: User, pay) -> Payment:
    payment = Payment(parking_record_id=record.id, amount=pay.amount, method=pay.method,
                      reference=pay.reference, recorded_by=user.id, paid_at=utcnow())
    db.add(payment)
    record.amount_paid = Decimal(record.amount_paid or 0) + Decimal(pay.amount)
    return payment


def exit_vehicle(db: Session, attendant: User, record_id: int, data) -> ParkingRecord:
    try:
        record = db.get(ParkingRecord, record_id, with_for_update=True)
        if record is None:
            raise AppError(404, "NOT_FOUND", "Parking record not found")
        if record.status != RecordStatus.ACTIVE:
            raise AppError(409, "CONFLICT", "Record is already completed")
        now = max(utcnow(), record.entry_time)
        fee = calculate_fee(active_tariff(db, record.vehicle.vehicle_type), record.entry_time, now)
        pay = data.payment
        paid = Decimal(pay.amount) if pay else Decimal("0")
        if paid > fee:
            raise AppError(422, "VALIDATION", "Payment exceeds the fee")
        balance = fee - paid
        if balance > 0 and not data.confirm_unpaid:
            raise AppError(409, "UNPAID_BALANCE",
                           f"Outstanding balance of {balance}; confirm to record it as unpaid")
        record.exit_time, record.fee_amount = now, fee
        record.amount_paid = Decimal("0.00")
        record.exit_attendant_id = attendant.id
        record.status = RecordStatus.COMPLETED
        if pay:
            _record_payment(db, record, attendant, pay)
        record.slot.status = SlotStatus.AVAILABLE
        audit.log(db, attendant.id, "EXIT", "ParkingRecord", record.id,
                  {"fee": str(fee), "paid": str(paid), "balance": str(balance)})
        if pay:
            audit.log(db, attendant.id, "PAYMENT", "ParkingRecord", record.id,
                      {"amount": str(paid), "method": pay.method})
        db.commit()
        return record
    except AppError:
        db.rollback()
        raise


def add_payment(db: Session, user: User, record_id: int, pay) -> ParkingRecord:
    record = db.get(ParkingRecord, record_id, with_for_update=True)
    if record is None:
        raise AppError(404, "NOT_FOUND", "Parking record not found")
    if record.fee_amount is None:
        raise AppError(409, "CONFLICT", "Fee is not computed until the vehicle exits")
    balance = record.balance
    if balance <= 0:
        raise AppError(409, "CONFLICT", "Record has no outstanding balance")
    if Decimal(pay.amount) > balance:
        raise AppError(422, "VALIDATION", f"Payment exceeds the outstanding balance of {balance}")
    _record_payment(db, record, user, pay)
    audit.log(db, user.id, "PAYMENT", "ParkingRecord", record.id,
              {"amount": str(pay.amount), "method": pay.method})
    db.commit()
    return record


def fee_preview(db: Session, record: ParkingRecord) -> dict:
    if record.status != RecordStatus.ACTIVE:
        raise AppError(409, "CONFLICT", "Record is already completed")
    now = max(utcnow(), record.entry_time)
    fee = calculate_fee(active_tariff(db, record.vehicle.vehicle_type), record.entry_time, now)
    hours = max(1, ceil((now - record.entry_time) / timedelta(hours=1)))
    return {"record_id": record.id, "hours_billed": hours, "fee_amount": fee}


def record_out(r: ParkingRecord) -> dict:
    return {"id": r.id, "vehicle_id": r.vehicle_id, "plate": r.vehicle.plate,
            "vehicle_type": r.vehicle.vehicle_type, "slot_id": r.slot_id, "slot_number": r.slot.number,
            "area_name": r.slot.area.name, "reservation_id": r.reservation_id, "entry_time": r.entry_time,
            "exit_time": r.exit_time, "fee_amount": r.fee_amount, "amount_paid": r.amount_paid,
            "balance": r.balance, "status": r.status, "payments": list(r.payments)}
