import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../api/ordersApi.js'
import useCreateOrder from '../hooks/useCreateOrder.js'

const WINDOWS = ['Morning', 'Afternoon', 'Evening']
const today = () => new Date().toISOString().slice(0, 10)
const money = (n) => `$${n.toFixed(2)}`

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm ' +
  'focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:opacity-50'

function validate({ lines, pickupDate, pickupWindow, deliveryDate, deliveryWindow, services }) {
  if (lines.length === 0) return 'Add at least one service to your order.'
  for (const l of lines) {
    const q = Number(l.quantity)
    const svc = services.find((s) => s.id === l.service_id)
    if (!(q > 0)) return 'Quantities must be greater than zero.'
    if (svc?.unit_type === 'item' && !Number.isInteger(q)) {
      return `${svc.name} must be ordered in whole items.`
    }
  }
  if (!pickupDate || !deliveryDate) return 'Choose a pickup and a delivery date.'
  if (pickupDate < today()) return 'Pickup date cannot be in the past.'
  const pickup = [pickupDate, WINDOWS.indexOf(pickupWindow)]
  const delivery = [deliveryDate, WINDOWS.indexOf(deliveryWindow)]
  const after =
    delivery[0] > pickup[0] || (delivery[0] === pickup[0] && delivery[1] > pickup[1])
  if (!after) return 'Delivery must be after the pickup slot.'
  return null
}

export default function NewOrderPage() {
  const navigate = useNavigate()
  const { createOrder, loading, error } = useCreateOrder()

  const [services, setServices] = useState([])
  const [servicesState, setServicesState] = useState('loading') // loading | ready | error
  const [lines, setLines] = useState([])
  const [pickupDate, setPickupDate] = useState('')
  const [pickupWindow, setPickupWindow] = useState('Morning')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [deliveryWindow, setDeliveryWindow] = useState('Evening')
  const [formError, setFormError] = useState(null)

  useEffect(() => {
    let cancelled = false
    apiRequest('/services?active_only=true')
      .then((data) => {
        if (cancelled) return
        setServices(data)
        setServicesState('ready')
      })
      .catch(() => !cancelled && setServicesState('error'))
    return () => {
      cancelled = true
    }
  }, [])

  const total = useMemo(
    () =>
      lines.reduce((sum, l) => {
        const svc = services.find((s) => s.id === l.service_id)
        return sum + (svc ? Number(svc.price) * (Number(l.quantity) || 0) : 0)
      }, 0),
    [lines, services],
  )

  const toggleService = (svc) =>
    setLines((prev) =>
      prev.some((l) => l.service_id === svc.id)
        ? prev.filter((l) => l.service_id !== svc.id)
        : [...prev, { service_id: svc.id, quantity: '1' }],
    )

  const setQuantity = (id, quantity) =>
    setLines((prev) => prev.map((l) => (l.service_id === id ? { ...l, quantity } : l)))

  const onSubmit = async (e) => {
    e.preventDefault()
    const problem = validate({
      lines, pickupDate, pickupWindow, deliveryDate, deliveryWindow, services,
    })
    setFormError(problem)
    if (problem) return
    const order = await createOrder({
      items: lines.map((l) => ({ service_id: l.service_id, quantity: String(l.quantity) })),
      pickup_date: pickupDate,
      pickup_window: pickupWindow,
      delivery_date: deliveryDate,
      delivery_window: deliveryWindow,
    })
    if (order) navigate(`/orders/${order.id}`)
  }

  const shownError = formError || error

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Place an order</h1>
        <p className="mt-1 text-sm text-slate-500">
          Pick your services and choose when we collect and return your laundry.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Services</h2>
        {servicesState === 'loading' && (
          <div role="status" className="mt-4 flex items-center gap-2 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
            Loading services…
          </div>
        )}
        {servicesState === 'error' && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            We couldn’t load the services. Please refresh and try again.
          </p>
        )}
        {servicesState === 'ready' && services.length === 0 && (
          <div className="mt-4 rounded-lg border border-dashed border-slate-300 p-6 text-center">
            <p className="font-medium text-slate-700">No services available yet</p>
            <p className="mt-1 text-sm text-slate-500">Please check back soon.</p>
          </div>
        )}
        {servicesState === 'ready' && services.length > 0 && (
          <ul className="mt-4 divide-y divide-slate-100">
            {services.map((svc) => {
              const line = lines.find((l) => l.service_id === svc.id)
              return (
                <li key={svc.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex flex-1 items-center gap-3">
                    <input
                      id={`service-${svc.id}`}
                      type="checkbox"
                      checked={Boolean(line)}
                      onChange={() => toggleService(svc)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <label
                      htmlFor={`service-${svc.id}`}
                      className="cursor-pointer text-sm font-medium text-slate-900"
                    >
                      {svc.name}
                      <span className="block text-xs font-normal text-slate-500">
                        {money(Number(svc.price))} per {svc.unit_type === 'kg' ? 'kg' : 'item'}
                      </span>
                    </label>
                  </div>
                  {line && (
                    <input
                      type="number"
                      min="0"
                      step={svc.unit_type === 'kg' ? '0.1' : '1'}
                      aria-label={`Quantity for ${svc.name}`}
                      value={line.quantity}
                      onChange={(e) => setQuantity(svc.id, e.target.value)}
                      className={`${inputClass} w-24`}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Pickup and delivery</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-700">Pickup</legend>
            <input
              type="date"
              aria-label="Pickup date"
              min={today()}
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className={inputClass}
            />
            <select
              aria-label="Pickup window"
              value={pickupWindow}
              onChange={(e) => setPickupWindow(e.target.value)}
              className={inputClass}
            >
              {WINDOWS.map((w) => <option key={w}>{w}</option>)}
            </select>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-700">Delivery</legend>
            <input
              type="date"
              aria-label="Delivery date"
              min={pickupDate || today()}
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className={inputClass}
            />
            <select
              aria-label="Delivery window"
              value={deliveryWindow}
              onChange={(e) => setDeliveryWindow(e.target.value)}
              className={inputClass}
            >
              {WINDOWS.map((w) => <option key={w}>{w}</option>)}
            </select>
          </fieldset>
        </div>
      </section>

      {shownError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {shownError}
        </div>
      )}

      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Estimated total</p>
          <p data-testid="order-total" className="text-2xl font-semibold text-slate-900">
            {money(total)}
          </p>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Placing order…' : 'Place order'}
        </button>
      </div>
    </form>
  )
}
