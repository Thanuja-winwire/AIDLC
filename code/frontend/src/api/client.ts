import type {
  Area, Occupancy, ParkingSession, Payment, PaymentMethod, RangeReportRow, Rate, Reservation,
  Role, Slot, SlotStatus, TokenOut, User, Vehicle, VehicleType, Violation, ViolationStatus,
  ViolationType,
} from '../types'

const BASE = '/api'
const TOKEN_KEY = 'parking.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function errorMessage(detail: unknown): string {
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((d) => {
        const loc = Array.isArray(d?.loc) ? d.loc.filter((p: string) => p !== 'body').join('.') : ''
        return loc ? `${loc}: ${d?.msg}` : String(d?.msg ?? 'Invalid input')
      })
      .join('; ')
  }
  return 'Something went wrong'
}

type Query = Record<string, string | number | boolean | undefined | null>

async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  const params = new URLSearchParams()
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') params.set(k, String(v))
    }
  }
  const qs = params.toString()
  const headers: Record<string, string> = {}
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(`${BASE}${path}${qs ? `?${qs}` : ''}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that the backend is running.')
  }

  if (res.status === 204) return undefined as T
  let data: any = null
  try {
    data = await res.json()
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'))
    throw new ApiError(res.status, errorMessage(data?.detail))
  }
  return data as T
}

const get = <T>(p: string, q?: Query) => request<T>('GET', p, undefined, q)
const post = <T>(p: string, b?: unknown) => request<T>('POST', p, b ?? {})
const patch = <T>(p: string, b: unknown) => request<T>('PATCH', p, b)
const put = <T>(p: string, b: unknown) => request<T>('PUT', p, b)
const del = (p: string) => request<void>('DELETE', p)

export const api = {
  // auth
  login: (username: string, password: string) => post<TokenOut>('/auth/login', { username, password }),
  register: (d: { username: string; password: string; full_name: string }) => post<User>('/auth/register', d),
  me: () => get<User>('/auth/me'),

  // users
  listUsers: (role?: Role) => get<User[]>('/users', { role }),
  createUser: (d: { username: string; password: string; full_name: string; role: Role }) =>
    post<User>('/users', d),
  updateUser: (id: number, d: { full_name?: string; role?: Role; is_active?: boolean; password?: string }) =>
    patch<User>(`/users/${id}`, d),

  // areas & slots
  listAreas: () => get<Area[]>('/areas'),
  createArea: (d: { name: string; location: string; capacity: number }) => post<Area>('/areas', d),
  updateArea: (id: number, d: { name?: string; location?: string; capacity?: number }) =>
    patch<Area>(`/areas/${id}`, d),
  deleteArea: (id: number) => del(`/areas/${id}`),
  listSlots: (q?: { area_id?: number; vehicle_type?: VehicleType; status?: SlotStatus }) =>
    get<Slot[]>('/slots', q),
  createSlot: (d: { area_id: number; number: string; vehicle_type: VehicleType }) => post<Slot>('/slots', d),
  updateSlot: (id: number, d: { number?: string; vehicle_type?: VehicleType; out_of_service?: boolean }) =>
    patch<Slot>(`/slots/${id}`, d),
  deleteSlot: (id: number) => del(`/slots/${id}`),

  // vehicles
  listVehicles: (q?: { owner_id?: number; q?: string }) => get<Vehicle[]>('/vehicles', q),
  createVehicle: (d: { plate_number: string; vehicle_type: VehicleType; owner_id?: number }) =>
    post<Vehicle>('/vehicles', d),
  updateVehicle: (id: number, d: { plate_number?: string; vehicle_type?: VehicleType }) =>
    patch<Vehicle>(`/vehicles/${id}`, d),
  deleteVehicle: (id: number) => del(`/vehicles/${id}`),

  // reservations
  listReservations: (q?: { status?: string; vehicle_id?: number }) => get<Reservation[]>('/reservations', q),
  createReservation: (d: { slot_id: number; vehicle_id: number; start_time: string; end_time: string }) =>
    post<Reservation>('/reservations', d),
  cancelReservation: (id: number) => post<Reservation>(`/reservations/${id}/cancel`),

  // sessions & payments
  listSessions: (q?: { active?: boolean; unpaid?: boolean; vehicle_id?: number }) =>
    get<ParkingSession[]>('/sessions', q),
  recordEntry: (d: { vehicle_id: number; slot_id: number }) => post<ParkingSession>('/sessions/entry', d),
  recordExit: (id: number) => post<ParkingSession>(`/sessions/${id}/exit`),
  paySession: (id: number, d: { amount: number | string; method: PaymentMethod }) =>
    post<Payment>(`/sessions/${id}/payments`, d),

  // rates
  listRates: () => get<Rate[]>('/rates'),
  setRate: (type: VehicleType, hourly_rate: number | string) => put<Rate>(`/rates/${type}`, { hourly_rate }),

  // violations
  listViolations: (q?: { status?: ViolationStatus; vehicle_id?: number }) => get<Violation[]>('/violations', q),
  logViolation: (d: { vehicle_id: number; type: ViolationType; notes: string; fine_amount: number | string }) =>
    post<Violation>('/violations', d),
  payViolation: (id: number, d: { amount: number | string; method: PaymentMethod }) =>
    post<Payment>(`/violations/${id}/payments`, d),
  waiveViolation: (id: number) => post<Violation>(`/violations/${id}/waive`),

  // reports
  occupancy: () => get<Occupancy[]>('/reports/occupancy'),
  rangeReport: (date_from: string, date_to: string) =>
    get<RangeReportRow[]>('/reports/range', { date_from, date_to }),
}
