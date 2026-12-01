import { useState } from "react";
import { api, money } from "../../api.js";
import { Alert, Field, PageHeader, Spinner, VEHICLE_TYPES, useLoad } from "../../components/ui.jsx";

function TariffCard({ type, tariff, onSaved }) {
  const [f, setF] = useState({
    first_hour_rate: tariff?.first_hour_rate ?? "0.00",
    additional_hour_rate: tariff?.additional_hour_rate ?? "0.00",
    daily_max: tariff?.daily_max ?? "0.00",
  });
  const [msg, setMsg] = useState({ kind: "error", text: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    try {
      await api("/tariffs", { method: "PUT", body: { vehicle_type: type, ...f } });
      setMsg({ kind: "success", text: "Tariff saved. Applies to future exits." });
      onSaved();
    } catch (err) {
      setMsg({ kind: "error", text: err.message });
    }
  };

  return (
    <form onSubmit={save} className="card space-y-4 p-5">
      <div className="flex items-baseline justify-between">
        <h2>{type}</h2>
        {tariff && <span className="text-xs text-slate-500">First hr {money(tariff.first_hour_rate)}</span>}
      </div>
      <Alert kind={msg.kind}>{msg.text}</Alert>
      <Field label="First hour rate"><input className="input" type="number" step="0.01" min="0" required value={f.first_hour_rate} onChange={set("first_hour_rate")} /></Field>
      <Field label="Each additional hour"><input className="input" type="number" step="0.01" min="0" required value={f.additional_hour_rate} onChange={set("additional_hour_rate")} /></Field>
      <Field label="Daily maximum"><input className="input" type="number" step="0.01" min="0" required value={f.daily_max} onChange={set("daily_max")} /></Field>
      <button type="submit" className="btn-primary w-full">Save tariff</button>
    </form>
  );
}

export default function TariffsPage() {
  const [tariffs, { loading, error, reload }] = useLoad(() => api("/tariffs"));
  return (
    <>
      <PageHeader title="Fee tariffs" subtitle="Hourly rates per vehicle type. Time is rounded up to the next full hour; the daily maximum caps each 24 hours." />
      <Alert>{error}</Alert>
      {loading && !tariffs ? <Spinner /> : (
        <div className="grid gap-5 md:grid-cols-3">
          {VEHICLE_TYPES.map((t) => {
            const cur = (tariffs || []).find((x) => x.vehicle_type === t);
            return <TariffCard key={t + (cur?.id ?? 0)} type={t} tariff={cur} onSaved={reload} />;
          })}
        </div>
      )}
    </>
  );
}
