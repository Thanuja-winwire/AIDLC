import { useState } from "react";
import { api, fmtDate } from "../../api.js";
import { Alert, Badge, Field, PageHeader, Spinner, Table, useLoad } from "../../components/ui.jsx";

const localInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function ReservationsPage() {
  const [reservations, { loading, error, reload }] = useLoad(() => api("/reservations"));
  const [vehicles] = useLoad(() => api("/vehicles"));
  const [areas] = useLoad(() => api("/areas"));
  const [areaId, setAreaId] = useState("");
  const [slots, { loading: slotsLoading }] = useLoad(
    () => (areaId ? api(`/areas/${areaId}/slots`) : Promise.resolve([])),
    [areaId]
  );
  const now = new Date();
  const [form, setForm] = useState({
    vehicle_id: "", slot_id: "",
    start: localInput(new Date(now.getTime() + 3600e3)),
    end: localInput(new Date(now.getTime() + 3 * 3600e3)),
  });
  const [msg, setMsg] = useState({ kind: "error", text: "" });

  const vehicle = (vehicles || []).find((v) => String(v.id) === String(form.vehicle_id));
  const choices = (slots || []).filter((s) => s.status !== "OUT_OF_SERVICE" && (!vehicle || s.vehicle_type === vehicle.vehicle_type));

  const create = async (e) => {
    e.preventDefault();
    try {
      await api("/reservations", {
        method: "POST",
        body: {
          vehicle_id: Number(form.vehicle_id),
          slot_id: Number(form.slot_id),
          start_time: new Date(form.start).toISOString(),
          end_time: new Date(form.end).toISOString(),
        },
      });
      setMsg({ kind: "success", text: "Reservation confirmed." });
      reload();
    } catch (err) {
      setMsg({ kind: "error", text: err.message });
    }
  };
  const cancel = async (id) => {
    try {
      await api(`/reservations/${id}/cancel`, { method: "POST" });
      reload();
    } catch (err) {
      setMsg({ kind: "error", text: err.message });
    }
  };

  return (
    <>
      <PageHeader title="Reservations" subtitle="Reserve a slot for up to 24 hours. Unclaimed slots are released 30 minutes after the start time." />
      <Alert kind={msg.kind} onClose={() => setMsg({ ...msg, text: "" })}>{msg.text}</Alert>
      <Alert>{error}</Alert>
      {vehicles && vehicles.length === 0 && <Alert>Register a vehicle first (My Vehicles) to make a reservation.</Alert>}
      <form onSubmit={create} className="card mb-6 grid gap-4 p-5 sm:grid-cols-3">
        <Field label="Vehicle">
          <select className="input" required value={form.vehicle_id} onChange={(e) => setForm({ ...form, vehicle_id: e.target.value, slot_id: "" })}>
            <option value="">Select…</option>
            {(vehicles || []).map((v) => <option key={v.id} value={v.id}>{v.plate} ({v.vehicle_type})</option>)}
          </select>
        </Field>
        <Field label="Area">
          <select className="input" required value={areaId} onChange={(e) => { setAreaId(e.target.value); setForm({ ...form, slot_id: "" }); }}>
            <option value="">Select…</option>
            {(areas || []).filter((a) => a.is_active).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </Field>
        <Field label="Slot">
          <select className="input" required disabled={!areaId || slotsLoading} value={form.slot_id} onChange={(e) => setForm({ ...form, slot_id: e.target.value })}>
            <option value="">Select…</option>
            {choices.map((s) => <option key={s.id} value={s.id}>{s.number} ({s.vehicle_type})</option>)}
          </select>
        </Field>
        <Field label="Start"><input className="input" type="datetime-local" required value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></Field>
        <Field label="End"><input className="input" type="datetime-local" required value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></Field>
        <div className="flex items-end"><button type="submit" className="btn-primary w-full" disabled={!vehicles?.length}>Reserve</button></div>
      </form>
      {loading && !reservations ? <Spinner /> : (
        <Table
          rows={reservations || []}
          empty={{ title: "No reservations", hint: "Book a slot above." }}
          columns={[
            { key: "slot_id", label: "Slot", render: (r) => `#${r.slot_id}` },
            { key: "start_time", label: "Start", render: (r) => fmtDate(r.start_time) },
            { key: "end_time", label: "End", render: (r) => fmtDate(r.end_time) },
            { key: "status", label: "Status", render: (r) => <Badge>{r.status}</Badge> },
            { key: "act", label: "", render: (r) => r.status === "ACTIVE" && <button type="button" className="btn-secondary !py-1" onClick={() => cancel(r.id)}>Cancel</button> },
          ]}
        />
      )}
    </>
  );
}
