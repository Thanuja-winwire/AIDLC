import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Package, Truck, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import type { Dashboard as DashboardData } from "../../api/types";
import { ErrorBanner, PageHeader, Spinner, StatCard } from "../../components/ui/ui";

export default function Dashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => api<DashboardData>("/admin/dashboard"),
    refetchInterval: 60_000,
  });
  if (isLoading) return <Spinner />;
  if (isError || !data) return <ErrorBanner message="Could not load the dashboard." />;
  return (
    <>
      <PageHeader title="Platform overview" subtitle="Live totals across all donors, NGOs and volunteers" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Completed donations" value={data.completed_donations} />
        <StatCard title="Food rescued" value={data.completed_quantity} hint="total quantity, all units" />
        <StatCard title="Active listings" value={data.active_listings} />
        <StatCard title="Open deliveries" value={data.open_deliveries} />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link to="/admin/users" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card hover:border-brand-500/50">
          <UserCheck className="h-5 w-5 text-brand-600" />
          <span className="text-sm">
            <strong>{data.pending_users}</strong> account{data.pending_users === 1 ? "" : "s"} awaiting approval
          </span>
        </Link>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <Package className="h-5 w-5 text-slate-400" />
          <span className="text-sm text-slate-600">Listings expire automatically every 5 minutes</span>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card">
          <Truck className="h-5 w-5 text-slate-400" />
          <CheckCircle2 className="hidden" />
          <span className="text-sm text-slate-600">Volunteers claim deliveries from the task board</span>
        </div>
      </div>
    </>
  );
}
