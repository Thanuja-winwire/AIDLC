import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Navigation } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "../../api/client";
import type { DeliveryTask } from "../../api/types";
import { Badge, Button, Card, EmptyState, ErrorBanner, PageHeader, Spinner } from "../../components/ui/ui";
import { formatDateTime, formatQty, label } from "../../lib/format";

export default function TaskBoard() {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["task-board"],
    queryFn: () => api<DeliveryTask[]>("/deliveries/board"),
    refetchInterval: 30_000,
  });
  const claim = useMutation({
    mutationFn: (id: string) => api(`/deliveries/${id}/claim`, { method: "POST" }),
    onSuccess: () => {
      setError(null);
      qc.invalidateQueries({ queryKey: ["task-board"] });
      qc.invalidateQueries({ queryKey: ["my-deliveries"] });
    },
    onError: (e) => {
      setError(e instanceof ApiError ? e.message : "Could not claim task");
      qc.invalidateQueries({ queryKey: ["task-board"] });
    },
  });

  return (
    <>
      <PageHeader title="Task board" subtitle="Open deliveries waiting for a volunteer" />
      <ErrorBanner message={error} />
      {isLoading ? (
        <Spinner />
      ) : !data?.length ? (
        <EmptyState title="No open deliveries" hint="When an NGO's delivery request is approved it will show up here." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((t) => (
            <Card key={t.id} className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2>{t.listing_title}</h2>
                  <p className="text-sm text-slate-500">
                    {formatQty(t.quantity, t.unit)} · {label(t.category)}
                  </p>
                </div>
                <Badge tone="blue">Pickup {formatDateTime(t.pickup_time)}</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <p className="flex gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <span>
                    <span className="text-slate-500">From </span>
                    {t.donor_name}, {t.pickup_address}
                  </span>
                </p>
                <p className="flex gap-2">
                  <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>
                    <span className="text-slate-500">To </span>
                    {t.ngo_name}, {t.dropoff_address ?? "address on file"}
                  </span>
                </p>
                <p className="text-slate-500">Allergens: {t.allergen_notes}</p>
              </div>
              <Button className="mt-auto" loading={claim.isPending && claim.variables === t.id} onClick={() => claim.mutate(t.id)}>
                Claim delivery
              </Button>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
