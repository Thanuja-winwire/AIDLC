import { useState } from "react";
import { Download } from "lucide-react";
import { api, downloadCsv, money } from "../../api.js";
import { Alert, PageHeader, Spinner, StatCard, Table, useLoad } from "../../components/ui.jsx";

const REPORTS = [
  { key: "occupancy", label: "Occupancy" },
  { key: "revenue", label: "Revenue" },
  { key: "traffic", label: "Entries & exits" },
  { key: "violations", label: "Violations" },
];

const iso = (d) => d.toISOString().slice(0, 10);

export default function ReportsPage() {
  const today = new Date();
  const [report, setReport] = useState("occupancy");
  const [from, setFrom] = useState(iso(new Date(today.getTime() - 6 * 864e5)));
  const [to, setTo] = useState(iso(today));
  const qs = `from=${from}&to=${to}`;
  const [rows, { loading, error }] = useLoad(() => api(`/reports/${report}?${qs}`), [report, from, to]);
  const [dlError, setDlError] = useState("");

  const current = (rows || []).filter((r) => r.section === "current");
  const totalOcc = current.reduce((a, r) => a + r.occupied, 0);
  const totalAll = current.reduce((a, r) => a + r.total, 0);
  const columns = rows?.length ? Object.keys(rows[0]).map((k) => ({
    key: k,
    label: k.replace(/_/g, " "),
    render: (r) => (["total", "fine_total"].includes(k) && report !== "occupancy" && r[k] !== "" ? money(r[k]) : r[k]),
  })) : [];

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle="Occupancy, revenue, traffic and violations."
        action={
          <button className="btn-secondary" onClick={() => downloadCsv(`/reports/${report}?${qs}&format=csv`, `${report}.csv`).catch((e) => setDlError(e.message))}>
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />
      <Alert>{error || dlError}</Alert>
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <div className="inline-flex rounded-lg bg-slate-200/70 p-1">
          {REPORTS.map((r) => (
            <button key={r.key} onClick={() => setReport(r.key)} className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${report === r.key ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
              {r.label}
            </button>
          ))}
        </div>
        <label className="text-sm">From <input type="date" className="input !w-auto" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-sm">To <input type="date" className="input !w-auto" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {report === "occupancy" && current.length > 0 && (
        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <StatCard label="Occupied now" value={totalOcc} tone="red" />
          <StatCard label="Total slots" value={totalAll} />
          <StatCard label="Overall occupancy" value={totalAll ? `${Math.round((100 * totalOcc) / totalAll)}%` : "0%"} tone="blue" />
        </div>
      )}
      {loading ? <Spinner /> : <Table rows={rows || []} columns={columns} empty={{ title: "No data for this range", hint: "Try a wider date range." }} />}
    </>
  );
}
