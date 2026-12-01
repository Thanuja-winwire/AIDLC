import { Link } from "react-router-dom";
import { api, fmtDate, money } from "../../api.js";
import { Alert, Badge, PageHeader, Spinner, StatCard, Table, useLoad } from "../../components/ui.jsx";

export default function HistoryPage() {
  const [records, { loading, error }] = useLoad(() => api("/parking/records"));
  const [violations] = useLoad(() => api("/violations"));

  const owed = (records || []).reduce((a, r) => a + Number(r.balance || 0), 0);
  const openFines = (violations || []).filter((v) => v.status === "OPEN").reduce((a, v) => a + Number(v.fine_amount), 0);

  return (
    <>
      <PageHeader title="History & fees" subtitle="Your parking sessions, fees and payments." />
      <Alert>{error}</Alert>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Sessions" value={records?.length ?? "—"} />
        <StatCard label="Unpaid parking fees" value={money(owed)} tone={owed > 0 ? "red" : "green"} />
        <StatCard label="Open fines" value={money(openFines)} tone={openFines > 0 ? "amber" : "green"} />
      </div>
      {loading && !records ? <Spinner /> : (
        <Table
          rows={records || []}
          empty={{ title: "No parking history yet", hint: "Completed visits and fees will appear here." }}
          columns={[
            { key: "plate", label: "Plate" },
            { key: "slot_number", label: "Slot" },
            { key: "entry_time", label: "Entry", render: (r) => fmtDate(r.entry_time) },
            { key: "exit_time", label: "Exit", render: (r) => fmtDate(r.exit_time) },
            { key: "fee_amount", label: "Fee", render: (r) => money(r.fee_amount) },
            { key: "amount_paid", label: "Paid", render: (r) => money(r.amount_paid) },
            { key: "balance", label: "Balance", render: (r) => <span className={Number(r.balance) > 0 ? "font-semibold text-rose-600" : ""}>{money(r.balance)}</span> },
            { key: "status", label: "Status", render: (r) => <Badge>{r.status}</Badge> },
          ]}
        />
      )}
      <p className="mt-4 text-sm text-slate-500">See violations in detail on the <Link className="font-medium text-brand-600 hover:underline" to="/violations">Violations page</Link>. Payments are recorded by an attendant at the gate.</p>
    </>
  );
}
