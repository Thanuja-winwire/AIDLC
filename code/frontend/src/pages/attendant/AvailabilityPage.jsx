import { useEffect } from "react";
import { api } from "../../api.js";
import { Alert, EmptyState, PageHeader, Spinner, StatCard, useLoad } from "../../components/ui.jsx";

export default function AvailabilityPage() {
  const [areas, { loading, error, reload }] = useLoad(() => api("/availability"));

  useEffect(() => {
    const id = setInterval(reload, 15000); // keep the view live
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <PageHeader title="Live availability" subtitle="Refreshes every 15 seconds." />
      <Alert>{error}</Alert>
      {loading && !areas ? <Spinner /> : !areas?.length ? (
        <div className="card"><EmptyState title="No active areas" hint="An admin needs to set up parking areas and slots." /></div>
      ) : (
        <div className="space-y-6">
          {areas.map((a) => {
            const pct = a.total ? Math.round((100 * a.occupied) / a.total) : 0;
            return (
              <section key={a.area_id} className="card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2>{a.area_name}</h2>
                  <span className="text-sm text-slate-500">{pct}% occupied</span>
                </div>
                <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${pct}%` }} />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <StatCard label="Available" value={a.available} tone="green" />
                  <StatCard label="Occupied" value={a.occupied} tone="red" />
                  <StatCard label="Reserved" value={a.reserved} tone="amber" />
                  <StatCard label="Out of service" value={a.out_of_service} />
                  <StatCard label="Total" value={a.total} />
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Free by type: {Object.entries(a.by_vehicle_type).map(([k, v]) => `${k} ${v}`).join(" · ")}
                </p>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
