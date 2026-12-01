import { useQuery } from "@tanstack/react-query";
import { Clock, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { CATEGORIES, Listing } from "../../api/types";
import { Badge, Card, EmptyState, PageHeader, Spinner } from "../../components/ui/ui";
import { formatQty, label, timeLeft } from "../../lib/format";

export default function BrowseListings() {
  const [category, setCategory] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["browse", category],
    queryFn: () => api<Listing[]>("/listings", { query: { category } }),
    refetchInterval: 60_000,
  });

  return (
    <>
      <PageHeader
        title="Available food"
        subtitle="Surplus listings you can request, soonest expiry first"
        action={
          <select className="field !w-44" aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {label(c)}
              </option>
            ))}
          </select>
        }
      />
      {isLoading ? (
        <Spinner />
      ) : !data?.length ? (
        <EmptyState title="Nothing available right now" hint="New surplus listings appear here as donors publish them. Check back soon." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((l) => (
            <Link key={l.id} to={`/ngo/listings/${l.id}`} className="group">
              <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:border-brand-500/50">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h2 className="line-clamp-2">{l.title}</h2>
                  {l.expiring_soon && <Badge tone="amber">Expiring soon</Badge>}
                </div>
                <p className="text-sm text-slate-500">
                  {l.donor_name} · {label(l.category)}
                </p>
                <p className="mt-3 text-2xl font-semibold text-brand-700">{formatQty(l.quantity_remaining, l.unit)}</p>
                <div className="mt-3 space-y-1 text-sm text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" /> {timeLeft(l.expiry_at)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" /> <span className="truncate">{l.pickup_address}</span>
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
