import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../../api/client";
import { CATEGORIES, HistoryItem } from "../../api/types";
import { useAuth } from "../../app/AuthContext";
import { EmptyState, PageHeader, Spinner, StatusBadge } from "../../components/ui/ui";
import { formatDateTime, formatQty, label } from "../../lib/format";

const STATUSES = ["COMPLETED", "DECLINED", "CANCELLED", "CLOSED"];

export default function History({ embedded = false }: { embedded?: boolean }) {
  const { user } = useAuth();
  const [finalStatus, setFinalStatus] = useState("");
  const [category, setCategory] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["history", finalStatus, category, from, to],
    queryFn: () =>
      api<HistoryItem[]>("/history", {
        query: {
          final_status: finalStatus,
          category,
          date_from: from ? new Date(from).toISOString() : "",
          date_to: to ? new Date(`${to}T23:59:59`).toISOString() : "",
        },
      }),
  });

  const showVolunteer = user?.role !== "VOLUNTEER" || true;

  return (
    <>
      {!embedded && <PageHeader title="Donation history" subtitle="A permanent record of your donations" />}
      <div className="mb-4 flex flex-wrap gap-3">
        <select className="field !w-44" aria-label="Status" value={finalStatus} onChange={(e) => setFinalStatus(e.target.value)}>
          <option value="">All outcomes</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
        <select className="field !w-44" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {label(c)}
            </option>
          ))}
        </select>
        <input className="field !w-40" type="date" aria-label="From date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <input className="field !w-40" type="date" aria-label="To date" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      {isLoading ? (
        <Spinner />
      ) : !data?.length ? (
        <EmptyState title="No history yet" hint="Finished donations will be recorded here." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-card">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Food</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3">NGO</th>
                {showVolunteer && <th className="px-4 py-3">Volunteer</th>}
                <th className="px-4 py-3">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDateTime(h.occurred_at)}</td>
                  <td className="px-4 py-3 font-medium">
                    {h.listing_title} <span className="font-normal text-slate-400">· {label(h.category)}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{formatQty(h.quantity, h.unit)}</td>
                  <td className="px-4 py-3">{h.donor_name}</td>
                  <td className="px-4 py-3">{h.ngo_name}</td>
                  {showVolunteer && <td className="px-4 py-3">{h.volunteer_name ?? "—"}</td>}
                  <td className="px-4 py-3">
                    <StatusBadge status={h.final_status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
