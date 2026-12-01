import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { DonationRequest } from "../../api/types";
import { Button, Card, EmptyState, ErrorBanner, PageHeader, Spinner, StatusBadge } from "../../components/ui/ui";
import { formatDateTime, formatQty, label } from "../../lib/format";

export default function MyRequests() {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["my-requests"],
    queryFn: () => api<DonationRequest[]>("/requests/mine"),
    refetchInterval: 30_000,
  });
  const act = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "cancel" | "confirm" }) => api(`/requests/${id}/${action}`, { method: "POST" }),
    onSuccess: () => {
      setError(null);
      qc.invalidateQueries({ queryKey: ["my-requests"] });
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : "Action failed"),
  });

  return (
    <>
      <PageHeader title="My requests" subtitle="Track your requests from approval to delivery" />
      <ErrorBanner message={error} />
      {isLoading ? (
        <Spinner />
      ) : !data?.length ? (
        <EmptyState
          title="You haven't requested any food yet"
          hint="Browse available listings and request what your organisation needs."
          action={
            <Link to="/ngo/browse">
              <Button>Browse food</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {data.map((r) => {
            const canCancel = r.status === "PENDING" || (r.status === "APPROVED" && !["PICKED_UP", "DELIVERED"].includes(r.delivery_status ?? ""));
            const canConfirm = r.status === "APPROVED" && r.fulfilment === "VOLUNTEER_DELIVERY" && r.delivery_status === "DELIVERED";
            return (
              <Card key={r.id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2>{r.listing_title}</h2>
                    <StatusBadge status={r.status} />
                    {r.delivery_status && r.status === "APPROVED" && <StatusBadge status={r.delivery_status} />}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {formatQty(r.quantity, r.listing_unit ?? "")} from {r.donor_name} · {label(r.fulfilment)}
                  </p>
                  {r.pickup_time && <p className="text-sm text-slate-500">Pickup {formatDateTime(r.pickup_time)} at {r.pickup_address}</p>}
                  {r.volunteer_name && <p className="text-sm text-slate-500">Volunteer: {r.volunteer_name}</p>}
                  {r.decline_reason && <p className="text-sm text-slate-500">Reason: {r.decline_reason}</p>}
                </div>
                <div className="flex gap-2">
                  {canConfirm && (
                    <Button loading={act.isPending} onClick={() => act.mutate({ id: r.id, action: "confirm" })}>
                      Confirm receipt
                    </Button>
                  )}
                  {canCancel && (
                    <Button variant="danger" onClick={() => window.confirm("Cancel this request?") && act.mutate({ id: r.id, action: "cancel" })}>
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
