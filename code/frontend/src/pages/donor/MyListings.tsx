import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, Pencil, Plus, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { Listing } from "../../api/types";
import { Badge, Button, Card, EmptyState, ErrorBanner, PageHeader, Spinner, StatusBadge } from "../../components/ui/ui";
import { formatDateTime, formatQty, label, timeLeft } from "../../lib/format";

export default function MyListings() {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["my-listings"], queryFn: () => api<Listing[]>("/listings/mine") });
  const withdraw = useMutation({
    mutationFn: (id: string) => api(`/listings/${id}/withdraw`, { method: "POST" }),
    onSuccess: () => {
      setError(null);
      qc.invalidateQueries({ queryKey: ["my-listings"] });
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : "Could not withdraw listing"),
  });

  return (
    <>
      <PageHeader
        title="My listings"
        subtitle="Surplus food you have shared"
        action={
          <Link to="/donor/listings/new">
            <Button>
              <Plus className="h-4 w-4" /> New listing
            </Button>
          </Link>
        }
      />
      <ErrorBanner message={error} />
      {isLoading ? (
        <Spinner />
      ) : !data?.length ? (
        <EmptyState
          title="No listings yet"
          hint="Share your surplus food so NGOs can request it before it expires."
          action={
            <Link to="/donor/listings/new">
              <Button>Create your first listing</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((l) => {
            const closed = l.status === "EXPIRED" || l.status === "WITHDRAWN";
            return (
              <Card key={l.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2>{l.title}</h2>
                    <p className="text-sm text-slate-500">{label(l.category)}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {l.expiring_soon && <Badge tone="amber">Expiring soon</Badge>}
                    <StatusBadge status={l.status} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">Remaining</p>
                    <p className="font-medium">
                      {formatQty(l.quantity_remaining, l.unit)} <span className="text-slate-400">of {formatQty(l.quantity_total, l.unit)}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Expires</p>
                    <p className="flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5 text-slate-400" /> {formatDateTime(l.expiry_at)}
                    </p>
                    {!closed && <p className="text-xs text-slate-400">{timeLeft(l.expiry_at)}</p>}
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <Link to={`/donor/listings/${l.id}/requests`}>
                    <Button variant="secondary">
                      <Users className="h-4 w-4" /> Requests
                    </Button>
                  </Link>
                  {!closed && (
                    <>
                      <Link to={`/donor/listings/${l.id}/edit`}>
                        <Button variant="ghost">
                          <Pencil className="h-4 w-4" /> Edit
                        </Button>
                      </Link>
                      <Button
                        variant="danger"
                        loading={withdraw.isPending && withdraw.variables === l.id}
                        onClick={() => window.confirm("Withdraw this listing? Pending requests will be closed.") && withdraw.mutate(l.id)}
                      >
                        Withdraw
                      </Button>
                    </>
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
