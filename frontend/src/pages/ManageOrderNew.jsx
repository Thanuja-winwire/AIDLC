import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useServices from "../hooks/useServices";
import { useCustomers, useCreateOrder, useRegisterCustomer } from "../hooks/useOrderManagement";
import { WINDOWS } from "../components/ScheduleForm";

const inputClass =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:bg-slate-100";
const primary =
  "rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60";
const errorBox = "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700";

export default function ManageOrderNew() {
  const navigate = useNavigate();
  const { services } = useServices();
  const [search, setSearch] = useState("");
  const customers = useCustomers(search);
  const register = useRegisterCustomer();
  const create = useCreateOrder();

  const [customerId, setCustomerId] = useState("");
  const [newCustomer, setNewCustomer] = useState({ name: "", email: "", password: "" });
  const [quantities, setQuantities] = useState({});
  const [slots, setSlots] = useState({ pickup_date: "", pickup_window: "Morning", delivery_date: "", delivery_window: "Morning" });
  const [notes, setNotes] = useState("");
  const [validation, setValidation] = useState("");

  const items = Object.entries(quantities)
    .filter(([, q]) => Number(q) > 0)
    .map(([service_id, q]) => ({ service_id: Number(service_id), quantity: Number(q) }));

  function addCustomer(e) {
    e.preventDefault();
    register.mutate(newCustomer, {
      onSuccess: (c) => {
        setCustomerId(String(c.id));
        setNewCustomer({ name: "", email: "", password: "" });
      },
    });
  }

  function submit(e) {
    e.preventDefault();
    if (!customerId) return setValidation("Choose a customer.");
    if (items.length === 0) return setValidation("Add at least one service.");
    if (!slots.pickup_date || !slots.delivery_date) return setValidation("Choose pickup and delivery dates.");
    if (slots.delivery_date < slots.pickup_date) return setValidation("Delivery date must be on or after the pickup date.");
    setValidation("");
    create.mutate(
      { customer_id: Number(customerId), items, ...slots, notes: notes.trim() || null },
      { onSuccess: (order) => navigate(`/manage/orders/${order.id}`) },
    );
  }

  const card = "rounded-xl border border-slate-200 bg-white p-6 shadow-sm";

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">New order</h1>

      <section className={card} aria-labelledby="customer-title">
        <h2 id="customer-title" className="text-lg font-semibold">Customer</h2>
        <label className="mt-3 block text-sm font-medium text-slate-700">
          Find a customer
          <input className={inputClass} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or email" />
        </label>
        <label className="mt-3 block text-sm font-medium text-slate-700">
          Customer
          <select className={inputClass} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">Select a customer…</option>
            {(customers.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
        </label>
        {customers.data?.length === 0 && <p className="mt-2 text-sm text-slate-500">No customers found. Register one below.</p>}

        <form onSubmit={addCustomer} className="mt-5 space-y-3 border-t border-slate-100 pt-4" noValidate>
          <h3 className="text-sm font-semibold text-slate-800">Register a new customer</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm font-medium text-slate-700">
              Name
              <input className={inputClass} value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Email
              <input className={inputClass} type="email" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Password
              <input className={inputClass} type="password" value={newCustomer.password} onChange={(e) => setNewCustomer({ ...newCustomer, password: e.target.value })} />
            </label>
          </div>
          {register.isError && <p role="alert" className={errorBox}>{register.error.message}</p>}
          <button type="submit" disabled={register.isPending} className={primary}>
            {register.isPending ? "Registering…" : "Register customer"}
          </button>
        </form>
      </section>

      <form onSubmit={submit} className="space-y-6" noValidate>
        <section className={card} aria-labelledby="items-title">
          <h2 id="items-title" className="text-lg font-semibold">Services</h2>
          {services.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No services available yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {services.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>
                    {s.name} <span className="text-slate-400">· {Number(s.price).toFixed(2)}</span>
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    aria-label={`Quantity of ${s.name}`}
                    className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-sm"
                    value={quantities[s.id] ?? ""}
                    onChange={(e) => setQuantities({ ...quantities, [s.id]: e.target.value })}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={card} aria-labelledby="slots-title">
          <h2 id="slots-title" className="text-lg font-semibold">Schedule</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Pickup date
              <input type="date" className={inputClass} value={slots.pickup_date} onChange={(e) => setSlots({ ...slots, pickup_date: e.target.value })} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Pickup window
              <select className={inputClass} value={slots.pickup_window} onChange={(e) => setSlots({ ...slots, pickup_window: e.target.value })}>
                {WINDOWS.map((w) => <option key={w}>{w}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Delivery date
              <input type="date" className={inputClass} value={slots.delivery_date} onChange={(e) => setSlots({ ...slots, delivery_date: e.target.value })} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Delivery window
              <select className={inputClass} value={slots.delivery_window} onChange={(e) => setSlots({ ...slots, delivery_window: e.target.value })}>
                {WINDOWS.map((w) => <option key={w}>{w}</option>)}
              </select>
            </label>
          </div>
          <label className="mt-4 block text-sm font-medium text-slate-700">
            Notes <span className="font-normal text-slate-400">(optional)</span>
            <input className={inputClass} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
        </section>

        {validation && <p role="alert" className={errorBox}>{validation}</p>}
        {create.isError && <p role="alert" className={errorBox}>{create.error.message}</p>}
        <button type="submit" disabled={create.isPending} className={primary}>
          {create.isPending ? "Creating…" : "Create order"}
        </button>
      </form>
    </main>
  );
}
