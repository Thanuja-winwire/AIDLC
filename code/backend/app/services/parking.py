"""Entry, exit and payments (BR-17..BR-25). Each operation is one transaction."""
from datetime import timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..models import (
    ParkingRecord,
    Payment,
    PaymentMethod,
    RecordStatus,
    Reservation,
    ReservationStatus,
    Slot,
    SlotStatus,
    Tariff,
    User,
    Vehicle,
    VehicleType,
    utcnow,
)
from . import ServiceError
from .audit import log_audit
from .fees import calculate_fee
from .reservations import expire_stale, grace, lock_slot

CENT = Decimal("0.01")


def _conflicting_reservation(db: Session, slot_id: int, now, exclude_id: int | None = None):
    q = select(Reservation.id).where(
        Reservation.slot_id == slot_id,
        Reservation.status == ReservationStatus.ACTIVE,
        Reservation.start_time < now + grace(),
        Reservation.end_time > now,
    )
    if exclude_id:
        q = q.where(Reservation.id != exclude_id)
    return db.scalar(q)


def record_entry(
    db: Session,
    attendant: User,
    plate: str,
    vehicle_type: VehicleType | None,
    slot_id: int | None,
    reservation_id: int | None,
) -> ParkingRecord:
    now = utcnow()
    expire_stale(db)

    vehicle = db.scalar(select(Vehicle).where(Vehicle.plate == plate))
    if vehicle is None:
        if vehicle_type is None:
            raise ServiceError(422, "vehicle_type is required for an unregistered plate")
        vehicle = Vehicle(plate=plate, vehicle_type=vehicle_type, is_walk_in=True)
        db.add(vehicle)
        db.flush()

    active = db.scalar(
        select(ParkingRecord.id).where(
            ParkingRecord.vehicle_id == vehicle.id, ParkingRecord.status == RecordStatus.ACTIVE
        )
    )
    if active:  # BR-17
        raise ServiceError(409, "Vehicle already has an active parking record")

    reservation = None
    if reservation_id is not None:
        reservation = db.get(Reservation, reservation_id)
        if reservation is None or reservation.vehicle_id != vehicle.id:
            raise ServiceError(404, "Reservation not found for this vehicle")
        if reservation.status != ReservationStatus.ACTIVE:
            raise ServiceError(409, "Reservation is not active")
    else:
        reservation = db.scalar(
            select(Reservation).where(
                Reservation.vehicle_id == vehicle.id,
                Reservation.status == ReservationStatus.ACTIVE,
                Reservation.start_time <= now + grace(),
                Reservation.end_time > now,
            )
        )
    if reservation is not None and now < reservation.start_time - grace():
        raise ServiceError(409, "Too early to claim this reservation")

    if reservation is not None:
        slot = lock_slot(db, reservation.slot_id)
    elif slot_id is not None:
        slot = lock_slot(db, slot_id)
        if slot is not None and _conflicting_reservation(db, slot.id, now):
            raise ServiceError(409, "Slot is reserved for another customer")
    else:
        reserved = select(Reservation.slot_id).where(
            Reservation.status == ReservationStatus.ACTIVE,
            Reservation.start_time < now + grace(),
            Reservation.end_time > now,
        )
        candidate = db.scalar(
            select(Slot)
            .where(
                Slot.is_active.is_(True),
                Slot.status == SlotStatus.AVAILABLE,
                Slot.vehicle_type == vehicle.vehicle_type,
                Slot.id.not_in(reserved),
            )
            .order_by(Slot.id)
            .limit(1)
        )
        if candidate is None:
            raise ServiceError(409, "No available slot for this vehicle type")
        slot = lock_slot(db, candidate.id)

    if slot is None or not slot.is_active:
        raise ServiceError(404, "Slot not found")
    if slot.status != SlotStatus.AVAILABLE:  # BR-18
        raise ServiceError(409, "Slot is not available")
    if slot.vehicle_type != vehicle.vehicle_type:
        raise ServiceError(422, "Slot type does not match vehicle type")

    record = ParkingRecord(
        vehicle_id=vehicle.id,
        slot_id=slot.id,
        reservation_id=reservation.id if reservation else None,
        entry_time=now,
        entry_attendant_id=attendant.id,
    )
    db.add(record)
    slot.status = SlotStatus.OCCUPIED
    if reservation is not None:
        reservation.status = ReservationStatus.FULFILLED
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise ServiceError(409, "Slot or vehicle is already in use")
    log_audit(db, attendant.id, "ENTRY", "ParkingRecord", record.id, {"plate": plate, "slot_id": slot.id})
    db.commit()
    return record


def _add_payment(
    db: Session, record: ParkingRecord, user: User, amount: Decimal, method: PaymentMethod, reference: str
) -> Payment:
    amount = Decimal(amount).quantize(CENT)
    if amount <= 0 or amount > record.balance:  # BR-24
        raise ServiceError(422, "Payment must be positive and not exceed the outstanding balance")
    payment = Payment(
        parking_record_id=record.id, amount=amount, method=method, reference=reference, recorded_by=user.id
    )
    db.add(payment)
    record.amount_paid = Decimal(record.amount_paid or 0) + amount
    db.flush()
    log_audit(db, user.id, "PAYMENT", "Payment", payment.id, {"record_id": record.id, "amount": amount})
    return payment


def record_exit(
    db: Session,
    attendant: User,
    record_id: int,
    confirm_unpaid: bool,
    payment_amount: Decimal | None,
    payment_method: PaymentMethod | None,
    reference: str,
) -> ParkingRecord:
    record = db.scalar(select(ParkingRecord).where(ParkingRecord.id == record_id).with_for_update())
    if record is None:
        raise ServiceError(404, "Parking record not found")
    if record.status != RecordStatus.ACTIVE:  # BR-19
        raise ServiceError(409, "Record is not active")

    exit_time = utcnow()
    if exit_time <= record.entry_time:
        exit_time = record.entry_time + timedelta(seconds=1)

    tariff = db.scalar(
        select(Tariff).where(
            Tariff.vehicle_type == record.vehicle.vehicle_type, Tariff.is_active.is_(True)
        )
    )
    if tariff is None:
        raise ServiceError(409, "No active tariff for this vehicle type")

    fee = calculate_fee(
        tariff.first_hour_rate, tariff.additional_hour_rate, tariff.daily_max, record.entry_time, exit_time
    )
    paying = Decimal(payment_amount).quantize(CENT) if payment_amount else Decimal("0.00")
    if paying > 0 and payment_method is None:
        raise ServiceError(422, "payment_method is required with payment_amount")
    if paying > fee:
        raise ServiceError(422, "Payment exceeds the fee")
    if fee - paying > 0 and not confirm_unpaid:  # BR-21
        raise ServiceError(
            409, f"Outstanding balance of {fee - paying}; confirm to record it as unpaid", "UNPAID_BALANCE"
        )

    record.fee_amount = fee  # BR-25
    record.exit_time = exit_time
    record.exit_attendant_id = attendant.id
    if paying > 0:
        _add_payment(db, record, attendant, paying, payment_method, reference)
    record.status = RecordStatus.COMPLETED

    slot = lock_slot(db, record.slot_id)
    if slot is not None and slot.status == SlotStatus.OCCUPIED:
        slot.status = SlotStatus.AVAILABLE
    log_audit(db, attendant.id, "EXIT", "ParkingRecord", record.id, {"fee": fee, "balance": record.balance})
    db.commit()
    return record


def record_payment(
    db: Session, user: User, record_id: int, amount: Decimal, method: PaymentMethod, reference: str
) -> Payment:
    record = db.scalar(select(ParkingRecord).where(ParkingRecord.id == record_id).with_for_update())
    if record is None:
        raise ServiceError(404, "Parking record not found")
    if record.fee_amount is None:
        raise ServiceError(409, "Fee is calculated at exit; record the exit first")
    payment = _add_payment(db, record, user, amount, method, reference)
    db.commit()
    return payment
