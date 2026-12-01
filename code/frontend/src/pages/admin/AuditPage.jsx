import { useState } from "react";
import { api, fmtDate } from "../../api.js";
import { Alert, Badge, PageHeader, Spinner, Table, useLoad } from "../../components/ui.jsx";

export default function AuditPage() {
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const q = new URLSearchParams();
  if (action) q.set("action", action);
  if (from) q.set("from", from);
  if (to) q.set("to", to);
  const [rows, { loading, error }] = useLoad(() => api(`/audit?${q}`), [action, from, to]);

  return (
    <>
      <PageHeader title="Audit log" subtitle="Append-only record of sensitive actions." />
      <Alert>{error}</Alert>
      <div className="mb-5 flex flex-wrap gap-4">
        <select className="input !w-auto" value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">All actions</option>
          {["LOGIN", "ENTRY", "EXIT", "PAYMENT", "TARIFF_CHANGE", "USER_CREATE", "USER_UPDATE", "USER_DEACTIVATE", "VIOLATION_CREATE", "VIOLATION_STATUS", "RESERVATION_CREATE", "RESERVATION_CANCEL", "AREA_CREATE", "AREA_UPDATE", "SLOT_CREATE", "SLOT_UPDATE", "VEHICLE_CREATE"].map((a) => <option key={a}>{a}</option>)}
        </select>
        <input type="date" className="input !w-auto" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
        <input type="date" className="input !w-auto" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
      </div>
      {loading ? <Spinner /> : (
        <Table
          rows={rows || []}
          empty={{ title: "No audit entries match", hint: "Adjust the filters." }}
          columns={[
            { key: "timestamp", label: "Time", render: (r) => fmtDate(r.timestamp) },
            { key: "actor_id", label: "Actor", render: (r) => r.actor_id ?? "system" },
            { key: "action", label: "Action", render: (r) => <Badge tone="blue">{r.action}</Badge> },
            { key: "entity", label: "Entity", render: (r) => `${r.entity_type} #${r.entity_id ?? ""}` },
            { key: "details", label: "Details", render: (r) => <code className="text-xs text-slate-500">{r.details}</code> },
          ]}
        />
      )}
    </>
  );
}
