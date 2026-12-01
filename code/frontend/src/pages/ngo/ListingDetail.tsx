import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { Fulfilment, Listing } from "../../api/types";
import { useAuth } from "../../app/AuthContext";
import { Badge, Button, Card, ErrorBanner, Field, PageHeader, Spinner } from "../../components/ui/ui";
import { formatDateTime, formatQty, label, timeLeft } from "../../lib/format";

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const [qty, setQty] = useState("");
  const [fulfilment, setFulfilment] = useState<Fulfilment>("VOLUNTEER_DELIVERY");
  const [dropoff, setDropoff] = useState(user?.address ?? "");
  const [error, setError] = useState<string | null>(null);

  const { data: l, isLoading, isError } = useQuery({ queryKey: ["listing", id], queryFn: () => api<Listing>(`/listings/${id}`) });

  const submit = useMutation({
    mutationFn: () => api("/requests", { body: { listing_id: id, quantity: Number(qty), fulfilment, dropoff_address: dropoff || undefined } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-requests"] });
      qc.invalidateQueries({ queryKey: ["browse"] });
      navigate("/ngo/requests");
    },
    onError: (e) => {
      setError(e instanceof ApiError ? e.message : "Could not submit request");
      qc.invalidateQueries({ queryKey: ["listing", id] });
    },
  });

  if (isLoading) return <Spinner />;
  if (isError || !l) return <ErrorBanner message="This listing is no longer available." />;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const n = Number(qty);
    if (!(n > 0)) return setError("Enter a quantity greater than 0");
    if (n > l.quantity_remaining) return setError(`Only ${formatQty(l.quantity_remaining, l.unit)} remaining`);
    submit.mutate();
  };

  return (
    <>
      <Link to="/ngo/browse" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to browse
      </Link>
      <PageHeader title={l.title} subtitle={`${l.donor_name} · ${label(l.category)}`} action={l.expiring_soon ? <Badge tone="amber">Expiring soon</Badge> : undefined} />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="space-y-4 lg:col-span-3">
          {l.description && <p className="text-slate-600">{l.description}</p>}
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Available</dt>
              <dd className="text-lg font-semibold text-brand-700">{formatQty(l.quantity_remaining, l.unit)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Expires</dt>
              <dd className="font-medium">
                {formatDateTime(l.expiry_at)} <span className="text-slate-400">({timeLeft(l.expiry_at)})</span>
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Pickup address</dt>
              <dd className="font-medium">{l.pickup_address}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Pickup window</dt>
              <dd className="font-medium">
                {formatDateTime(l.pickup_window_start)} – {formatDateTime(l.pickup_window_end)}
              </dd>
            </div>
          </dl>
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Allergens:</strong> {l.allergen_notes}
            </span>
          </div>
        </Card>
        <form onSubmit={onSubmit} className="lg:col-span-2">
          <Card className="space-y-4">
            <h2>Request this food</h2>
            <ErrorBanner message={error} />
            <Field label={`Quantity (${l.unit})`} hint={`Up to ${formatQty(l.quantity_remaining, l.unit)}`}>
              <input className="field" type="number" step="any" min="0" required value={qty} onChange={(e) => setQty(e.target.value)} />
            </Field>
            <Field label="Fulfilment">
              <select className="field" value={fulfilment} onChange={(e) => setFulfilment(e.target.value as Fulfilment)}>
                <option value="VOLUNTEER_DELIVERY">Volunteer delivery</option>
                <option value="SELF_PICKUP">We will pick it up</option>
              </select>
            </Field>
            {fulfilment === "VOLUNTEER_DELIVERY" && (
              <Field label="Drop-off address">
                <input className="field" required value={dropoff} onChange={(e) => setDropoff(e.target.value)} />
              </Field>
            )}
            <Button type="submit" loading={submit.isPending} className="w-full">
              Submit request
            </Button>
            <p className="text-xs text-slate-400">The donor will review your request and schedule a pickup time.</p>
          </Card>
        </form>
      </div>
    </>
  );
}
