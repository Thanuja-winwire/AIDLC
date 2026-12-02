// Types mirror the backend schemas. Decimal values arrive as strings; datetimes as naive-UTC ISO strings.
export type Role = 'admin' | 'attendant' | 'customer'
export type VehicleType = 'car' | 'motorcycle' | 'truck'
export type SlotStatus = 'available' | 'occupied' | 'reserved' | 'out_of_service'
export type ReservationStatus = 'active' | 'cancelled' | 'completed' | 'expired'
export type PaymentStatus = 'unpaid' | 'paid'
export type PaymentMethod = 'cash' | 'card'
export type ViolationType = 'overstay' | 'wrong_slot' | 'no_reservation' | 'other'
export type ViolationStatus = 'open' | 'paid' | 'waived'

export const VEHICLE_TYPES: VehicleType[] = ['car', 'motorcycle', 'truck']
export const VIOLATION_TYPES: ViolationType[] = ['overstay', 'wrong_slot', 'no_reservation', 'other']

export interface User {
  id: number
  username: string
  full_name: string
  role: Role
  is_active: boolean
  created_at: string
}

export interface TokenOut {
  access_token: string
  token_type: string
  user: User
}

export interface Area {
  id: number
  name: string
  location: string
  capacity: number
  slot_count: number
}

export interface Slot {
  id: number
  area_id: number
  number: string
  vehicle_type: VehicleType
  status: SlotStatus
}

export interface Vehicle {
  id: number
  plate_number: string
  vehicle_type: VehicleType
  owner_id: number
}

export interface Reservation {
  id: number
  slot_id: number
  vehicle_id: number
  customer_id: number
  start_time: string
  end_time: string
  status: ReservationStatus
  created_at: string
  slot_number: string
  area_id: number
  plate_number: string
}

export interface ParkingSession {
  id: number
  vehicle_id: number
  plate_number: string
  slot_id: number
  slot_number: string
  area_id: number
  reservation_id: number | null
  entry_time: string
  exit_time: string | null
  fee_amount: string | null
  payment_status: PaymentStatus
  outstanding: string
}

export interface Payment {
  id: number
  session_id: number | null
  violation_id: number | null
  amount: string
  method: PaymentMethod
  paid_at: string
  recorded_by: number
}

export interface Rate {
  vehicle_type: VehicleType
  hourly_rate: string
}

export interface Violation {
  id: number
  vehicle_id: number
  type: ViolationType
  notes: string
  fine_amount: string
  status: ViolationStatus
  logged_at: string
  logged_by: number
  plate_number: string
}

export interface Occupancy {
  area_id: number
  area_name: string
  total: number
  occupied: number
  reserved: number
  out_of_service: number
  available: number
  occupancy_pct: number
}

export interface RangeReportRow {
  area_id: number
  area_name: string
  entries: number
  exits: number
  fee_revenue: string
  fine_revenue: string
  violations: number
}
