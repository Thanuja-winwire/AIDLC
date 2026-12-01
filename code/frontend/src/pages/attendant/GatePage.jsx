import { useState } from "react";
import { LogIn, LogOut } from "lucide-react";
import { api, fmtDate, money } from "../../api.js";
import { Alert, Badge, Field, PageHeader, Spinner, Table, VEHICLE_TYPES, useLoad } from "../../components/ui.jsx";

export default function GatePage() {
  const [active, { loading, error, reload }] = useLoad(() => api("/parking/active"));
  const [entry, setEntry] = useState({ plate: "", vehicle_type: "CAR" });
  const [msg, setMsg] = useState({ kind: "error", text: "" });
  const [exiting, setExiting] = useState(null); // record being checked out
  const [pay, setPay] = useState({ amount: "", method: "CASH" });

  const doEntry = async (e) => {
    e.preventDefault();
    try {
      const r = await api("/parking/entry", { method: "POST", body: { plate: entry.plate, vehicle_type: entry.vehicle_type } });
      setMsg({ kind: "success", text: `${r.plate} parked in slot ${r.slot_number}.` });
      setEntry({ plate: "", vehicle_type: "CAR" });
      reload();
    } catch (err) {
      // A registered vehicle does not need a type; retry hint is in the message.
      setMsg({ kind: "error", text: err.message });
    }
  };

  const doExit = async (confirm_unpaid) => {
    const body = { confirm_unpaid };
    if (pay.amount) { body.payment_amount = pay.amount; body.payment_method = pay.method; }
    try {
      const r = await api(`/parking/${exiting.id}/exit`, { method: "POST", body });
      setMsg({ kind: "success", text: `${r.plate} exited. Fee ${money(r.fee_amount)}, balance ${money(r.balance)}.` });
      setExiting(null);
      setPay({ amount: "", method: "CASH" });
      reload();
    } catch (err) {
      if (err.code === "UNPAID_BALANCE" && window.confirm(`${err.message}. Record the balance as unpaid and let the vehicle leave?`)) {
        return doExit(true);
      }
      setMsg({ kind: "error", text: err.message });
    }
  };

  return (
    <>
      <PageHeader title="Entry & exit" subtitle="Record arrivals and departures at the gate." />
      <Alert kind={msg.kind} onClose={() => setMsg({ ...msg, text: "" })}>{msg.text}</Alert>
      <Alert>{error}</Alert>

      <form onSubmit={doEntry} className="card mb-6 flex flex-wrap items-end gap-4 p-5">
        <Field label="Plate number"><input className="input uppercase" required value={entry.plate} onChange={(e) => setEntry({ ...entry, plate: e.target.value })} placeholder="ABC-123" /></Field>
        <Field label="Vehicle type (new vehicles)">
          <select className="input" value={entry.vehicle_type} onChange={(e) => setEntry({ ...entry, vehicle_type: e.target.value })}>
            {VEHICLE_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <button type="submit" className="btn-primary"><LogIn className="h-4 w-4" /> Record entry</button>
        <p className="basis-full text-xs text-slate-500">A slot is assigned automatically; reservations are honored when the plate matches.</p>
      </form>

      <h2 className="mb-3">Currently parked ({active?.length ?? 0})</h2>
      {loading && !active ? <Spinner /> : (
        <Table
          rows={active || []}
          empty={{ title: "No vehicles parked", hint: "Recorded entries will show up here." }}
          columns={[
            { key: "plate", label: "Plate" },
            { key: "slot_number", label: "Slot" },
            { key: "entry_time", label: "Entered", render: (r) => fmtDate(r.entry_time) },
            { key: "status", label: "Status", render: (r) => <Badge>{r.status}</Badge> },
            { key: "act", label: "", render: (r) => <button type="button" className="btn-secondary !py-1" onClick={() => setExiting(r)}><LogOut className="h-4 w-4" /> Exit</button> },
          ]}
        />
      )}

      {exiting && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
          <div className="card w-full max-w-md space-y-4 p-6 shadow-xl">
            <h2>Check out {exiting.plate}</h2>
            <p className="text-sm text-slate-500">The fee is calculated at exit from the active tariff. Optionally record a payment now.</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Payment amount"><input className="input" type="number" step="0.01" min="0" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></Field>
              <Field label="Method"><select className="input" value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}><option>CASH</option><option>CARD</option><option>OTHER</option></select></Field>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setExiting(null)}>Cancel</button>
              <button type="button" className="btn-primary" onClick={() => doExit(false)}>Complete exit</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
