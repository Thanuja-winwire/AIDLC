import { useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../../api.js";
import { Alert, Field, PageHeader, Spinner, Table, VEHICLE_TYPES, useLoad } from "../../components/ui.jsx";

export default function VehiclesPage() {
  const [vehicles, { loading, error, reload }] = useLoad(() => api("/vehicles"));
  const [form, setForm] = useState({ plate: "", vehicle_type: "CAR", make: "", model: "" });
  const [msg, setMsg] = useState({ kind: "error", text: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    try {
      await api("/vehicles", { method: "POST", body: form });
      setForm({ plate: "", vehicle_type: "CAR", make: "", model: "" });
      setMsg({ kind: "success", text: "Vehicle registered." });
      reload();
    } catch (err) {
      setMsg({ kind: "error", text: err.message });
    }
  };

  return (
    <>
      <PageHeader title="My vehicles" subtitle="Register your vehicles to make reservations." />
      <Alert kind={msg.kind} onClose={() => setMsg({ ...msg, text: "" })}>{msg.text}</Alert>
      <Alert>{error}</Alert>
      <form onSubmit={add} className="card mb-6 grid gap-4 p-5 sm:grid-cols-5">
        <Field label="Plate"><input className="input uppercase" required value={form.plate} onChange={set("plate")} /></Field>
        <Field label="Type"><select className="input" value={form.vehicle_type} onChange={set("vehicle_type")}>{VEHICLE_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Make"><input className="input" value={form.make} onChange={set("make")} /></Field>
        <Field label="Model"><input className="input" value={form.model} onChange={set("model")} /></Field>
        <div className="flex items-end"><button type="submit" className="btn-primary w-full"><Plus className="h-4 w-4" /> Add</button></div>
      </form>
      {loading && !vehicles ? <Spinner /> : (
        <Table
          rows={vehicles || []}
          empty={{ title: "No vehicles yet", hint: "Add your first vehicle above." }}
          columns={[
            { key: "plate", label: "Plate" },
            { key: "vehicle_type", label: "Type" },
            { key: "make", label: "Make" },
            { key: "model", label: "Model" },
          ]}
        />
      )}
    </>
  );
}
