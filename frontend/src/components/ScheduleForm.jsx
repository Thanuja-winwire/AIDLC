import { useState } from "react";
import { useReschedule } from "../hooks/useOrderManagement";

export const WINDOWS = ["Morning", "Afternoon", "Evening"];

const inputClass =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:bg-slate-100";

export default function ScheduleForm({ orderId, order, disabled = false }) {
  const [pickupDate, setPickupDate] = useState(order.pickup_date ?? "");
  const [pickupWindow, setPickupWindow] = useState(order.pickup_window ?? "Morning");
  const [deliveryDate, setDeliveryDate] = useState(order.delivery_date ?? "");
  const [deliveryWindow, setDeliveryWindow] = useState(order.delivery_window ?? "Morning");
  const [validation, setValidation] = useState("");
  const [saved, setSaved] = useState(false);
  const reschedule = useReschedule(orderId);
  const busy = disabled || reschedule.isPending;

  function submit(e) {
    e.preventDefault();
    setSaved(false);
    if (!pickupDate || !deliveryDate) {
      setValidation("Choose both a pickup date and a delivery date.");
      return;
    }
    if (deliveryDate < pickupDate) {
      setValidation("Delivery date must be on or after the pickup date.");
      return;
    }
    setValidation("");
    reschedule.mutate(
      {
        pickup_date: pickupDate,
        pickup_window: pickupWindow,
        delivery_date: deliveryDate,
        delivery_window: deliveryWindow,
      },
      { onSuccess: () => setSaved(true) },
    );
  }

  const windowSelect = (value, setter, label) => (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <select className={inputClass} value={value} disabled={busy} onChange={(e) => setter(e.target.value)}>
        {WINDOWS.map((w) => (
          <option key={w} value={w}>
            {w}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="schedule-title">
      <h2 id="schedule-title" className="text-lg font-semibold text-slate-900">
        Schedule
      </h2>
      <p className="mt-1 text-sm text-slate-500">Change the pickup and delivery slots.</p>

      {disabled && (
        <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
          A {order.status} order cannot be rescheduled.
        </p>
      )}

      <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Pickup date
            <input type="date" className={inputClass} value={pickupDate} disabled={busy} onChange={(e) => setPickupDate(e.target.value)} />
          </label>
          {windowSelect(pickupWindow, setPickupWindow, "Pickup window")}
          <label className="block text-sm font-medium text-slate-700">
            Delivery date
            <input type="date" className={inputClass} value={deliveryDate} disabled={busy} onChange={(e) => setDeliveryDate(e.target.value)} />
          </label>
          {windowSelect(deliveryWindow, setDeliveryWindow, "Delivery window")}
        </div>

        {validation && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {validation}
          </p>
        )}
        {reschedule.isError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {reschedule.error.message}
          </p>
        )}
        {saved && (
          <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            Schedule updated.
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {reschedule.isPending ? "Saving…" : "Save schedule"}
        </button>
      </form>
    </section>
  );
}
