import { useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../../api.js";
import { Alert, Badge, Field, PageHeader, Spinner, Table, VEHICLE_TYPES, useLoad } from "../../components/ui.jsx";

export default function AreasPage() {
  const [areas, { loading, error, reload }] = useLoad(() => api("/areas"));
  const [selected, setSelected] = useState(null);
  const [msg, setMsg] = useState({ kind: "error", text: "" });
  const [form, setForm] = useState({ name: "", location: "", capacity: 10 });

  const run = async (fn, ok) => {
    try {
      await fn();
      setMsg({ kind: "success", text: ok });
      reload();
    } catch (e) {
      setMsg({ kind: "error", text: e.message });
    }
  };

  const addArea = (e) => {
    e.preventDefault();
    void run(async () => {
      await api("/areas", { method: "POST", body: { ...form, capacity: Number(form.capacity) } });
      setForm({ name: "", location: "", capacity: 10 });
    }, "Area created.");
  };

  return (
    <>
      <PageHeader title="Parking areas & slots" subtitle="Define areas, then add slots for each vehicle type." />
      <Alert kind={msg.kind} onClose={() => setMsg({ ...msg, text: "" })}>{msg.text}</Alert>
      <Alert>{error}</Alert>

      <form onSubmit={addArea} className="card mb-6 grid gap-4 p-5 sm:grid-cols-4">
        <Field label="Name"><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Location"><input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
        <Field label="Capacity"><input className="input" type="number" min="1" required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></Field>
        <div className="flex items-end"><button type="submit" className="btn-primary w-full"><Plus className="h-4 w-4" /> Add area</button></div>
      </form>

      {loading && !areas ? <Spinner /> : (
        <Table
          rows={areas || []}
          empty={{ title: "No parking areas yet", hint: "Create your first area above." }}
          columns={[
            { key: "name", label: "Area" },
            { key: "location", label: "Location" },
            { key: "capacity", label: "Capacity" },
            { key: "is_active", label: "Status", render: (a) => <Badge tone={a.is_active ? "green" : "slate"}>{a.is_active ? "Active" : "Inactive"}</Badge> },
            { key: "act", label: "", render: (a) => (
              <div className="flex gap-2">
                <button type="button" className="btn-secondary !py-1" onClick={() => setSelected(a)}>Slots</button>
                <button type="button" className="btn-secondary !py-1" onClick={() => run(() => api(`/areas/${a.id}`, { method: "PATCH", body: { is_active: !a.is_active } }), "Area updated.")}>
                  {a.is_active ? "Deactivate" : "Activate"}
                </button>
              </div>
            ) },
          ]}
        />
      )}
      {selected && <SlotsPanel area={selected} onMsg={setMsg} />}
    </>
  );
}

function SlotsPanel({ area, onMsg }) {
  const [slots, { loading, reload }] = useLoad(() => api(`/areas/${area.id}/slots`), [area.id]);
  const [number, setNumber] = useState("");
  const [type, setType] = useState("CAR");

  const add = async (e) => {
    e.preventDefault();
    try {
      await api(`/areas/${area.id}/slots`, { method: "POST", body: { number, vehicle_type: type } });
      setNumber("");
      onMsg({ kind: "success", text: "Slot added." });
      reload();
    } catch (err) {
      onMsg({ kind: "error", text: err.message });
    }
  };
  const patch = async (id, body) => {
    try {
      await api(`/slots/${id}`, { method: "PATCH", body });
      reload();
    } catch (err) {
      onMsg({ kind: "error", text: err.message });
    }
  };

  return (
    <div className="mt-8">
      <h2 className="mb-3">Slots in {area.name}</h2>
      <form onSubmit={add} className="card mb-4 flex flex-wrap items-end gap-4 p-4">
        <Field label="Slot number"><input className="input" required value={number} onChange={(e) => setNumber(e.target.value)} /></Field>
        <Field label="Vehicle type">
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            {VEHICLE_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <button type="submit" className="btn-primary"><Plus className="h-4 w-4" /> Add slot</button>
      </form>
      {loading && !slots ? <Spinner /> : (
        <Table
          rows={slots || []}
          empty={{ title: "No slots in this area", hint: "Add slots to start accepting vehicles." }}
          columns={[
            { key: "number", label: "Slot" },
            { key: "vehicle_type", label: "Type" },
            { key: "status", label: "Status", render: (s) => <Badge>{s.status}</Badge> },
            { key: "act", label: "", render: (s) => s.status === "OUT_OF_SERVICE"
              ? <button type="button" className="btn-secondary !py-1" onClick={() => patch(s.id, { status: "AVAILABLE" })}>Return to service</button>
              : <button type="button" className="btn-secondary !py-1" disabled={s.status === "OCCUPIED"} onClick={() => patch(s.id, { status: "OUT_OF_SERVICE" })}>Take out of service</button> },
          ]}
        />
      )}
    </div>
  );
}
