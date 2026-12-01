import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api, ApiError } from "../../api/client";
import type { DeliveryTask } from "../../api/types";
import { Button, Card, EmptyState, ErrorBanner, PageHeader, Spinner, StatusBadge } from "../../components/ui/ui";
import { formatDateTime, formatQty } from "../../lib/format";

type Action = "release" | "picked-up" | "delivered";

export default function MyDeliveries() {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["my-deliveries"],
    queryFn: () => api<DeliveryTask[]>("/deliveries/mine"),
    refetchInterval: 30_000,
  });
  const act = useMutation({
    mutationFn: ({ id, action }: { id: string; action: Action }) => api(`/deliveries/${id}/${action}`, { method: "POST" }),
    onSuccess: () => {
      setError(null);
      qc.invalidateQueries({ queryKey: ["my-deliveries"] });
      qc.invalidateQueries({ queryKey: ["task-board"] });
    },
    onError: (e) => {
      setError(e instanceof ApiError ? e.message : "Action failed");
      qc.invalidateQueries({ queryKey: ["my-deliveries"] });
    },
  });

  return (
    <>
      <PageHeader title="My deliveries" subtitle="Deliveries you have claimed" />
      <ErrorBanner message={error} />
      {isLoading ? (
        <Spinner />
      ) : !data?.length ? (
        <EmptyState title="No deliveries yet" hint="Claim a task from the task board to get started." />
      ) : (
        <div className="space-y-3">
          {data.map((t) => (
            <Card key={t.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2>{t.listing_title}</h2>
                  <StatusBadge status={t.status} />
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {formatQty(t.quantity, t.unit)} · {t.donor_name} → {t.ngo_name}
                </p>
                <p className="text-sm text-slate-500">
                  Pickup {formatDateTime(t.pickup_time)} at {t.pickup_address}
                </p>
                <p className="text-sm text-slate-500">Drop-off: {t.dropoff_address ?? "address on file"}</p>
              </div>
              <div className="flex gap-2">
                {t.status === "CLAIMED" && (
                  <>
                    <Button loading={act.isPending} onClick={() => act.mutate({ id: t.id, action: "picked-up" })}>
                      Mark picked up
                    </Button>
                    <Button variant="secondary" onClick={() => window.confirm("Release this delivery back to the board?") && act.mutate({ id: t.id, action: "release" })}>
                      Release
                    </Button>
                  </>
                )}
                {t.status === "PICKED_UP" && (
                  <Button loading={act.isPending} onClick={() => act.mutate({ id: t.id, action: "delivered" })}>
                    Mark delivered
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
