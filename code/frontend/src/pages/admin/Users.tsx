import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api, ApiError } from "../../api/client";
import type { User, UserStatus } from "../../api/types";
import { Button, Card, EmptyState, ErrorBanner, PageHeader, Spinner, StatusBadge } from "../../components/ui/ui";
import { label } from "../../lib/format";

const FILTERS: { value: UserStatus | ""; text: string }[] = [
  { value: "PENDING", text: "Pending" },
  { value: "ACTIVE", text: "Active" },
  { value: "REJECTED", text: "Rejected" },
  { value: "DEACTIVATED", text: "Deactivated" },
  { value: "", text: "All" },
];

export default function Users() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<UserStatus | "">("PENDING");
  const [error, setError] = useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["admin-users", status], queryFn: () => api<User[]>("/admin/users", { query: { status } }) });
  const act = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "approve" | "reject" | "deactivate" }) => api(`/admin/users/${id}/${action}`, { method: "POST" }),
    onSuccess: () => {
      setError(null);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      qc.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : "Action failed"),
  });

  return (
    <>
      <PageHeader title="Users" subtitle="Approve new donors and NGOs, and manage access" />
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.text}
            onClick={() => setStatus(f.value)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${status === f.value ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}
          >
            {f.text}
          </button>
        ))}
      </div>
      <ErrorBanner message={error} />
      {isLoading ? (
        <Spinner />
      ) : !data?.length ? (
        <EmptyState title="No users in this view" />
      ) : (
        <div className="space-y-3">
          {data.map((u) => (
            <Card key={u.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2>{u.org_name ?? u.contact_name ?? u.email}</h2>
                  <StatusBadge status={u.status} />
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {u.email} · {label(u.role)}
                  {u.phone && ` · ${u.phone}`}
                </p>
                {u.address && <p className="text-sm text-slate-500">{u.address}</p>}
              </div>
              <div className="flex gap-2">
                {u.status === "PENDING" && (
                  <>
                    <Button onClick={() => act.mutate({ id: u.id, action: "approve" })}>Approve</Button>
                    <Button variant="danger" onClick={() => act.mutate({ id: u.id, action: "reject" })}>
                      Reject
                    </Button>
                  </>
                )}
                {(u.status === "REJECTED" || u.status === "DEACTIVATED") && (
                  <Button variant="secondary" onClick={() => act.mutate({ id: u.id, action: "approve" })}>
                    Reactivate
                  </Button>
                )}
                {u.status === "ACTIVE" && u.role !== "ADMIN" && (
                  <Button variant="danger" onClick={() => window.confirm("Deactivate this user? They lose access immediately.") && act.mutate({ id: u.id, action: "deactivate" })}>
                    Deactivate
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
