import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { DonationRequest, Listing } from "../../api/types";
import { Button, Card, EmptyState, ErrorBanner, Field, Modal, PageHeader, Spinner, StatusBadge } from "../../components/ui/ui";
import { formatDateTime, formatQty, fromLocalInput, label, toLocalInput } from "../../lib/format";

export default function ListingRequests() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [approving, setApproving] = useState<DonationRequest | null>(null);
  const [declining, setDeclining] = useState<DonationRequest | null>(null);
  const [pickup, setPickup] = useState("");
  const [reason, setReason] = useState("");

  const listing = useQuery({ queryKey: ["listing", id], queryFn: () => api<Listing>(`/listings/${id}`) });
  const requests = useQuery({ queryKey: ["listing-requests", id], queryFn: () => api<DonationRequest[]>(`/requests/listing/${id}`) });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["listing-requests", id] });
    qc.invalidateQueries({ queryKey: ["listing", id] });
    qc.invalidateQueries({ queryKey: ["my-listings"] });
  };
  const onError = (e: unknown) => setError(e instanceof ApiError ? e.message : "Action failed");

  const approve = useMutation({
    mutationFn: (r: DonationRequest) => api(`/requests/${r.id}/approve`, { body: { pickup_time: fromLocalInput(pickup) } }),
    onSuccess: () => {
      setApproving(null);
      setError(null);
      refresh();
    },
    onError: (e) => {
      setApproving(null);
      onError(e);
      refresh();
    },
  });
  const decline = useMutation({
    mutationFn: (r: DonationRequest) => api(`/requests/${r.id}/decline`, { body: { reason: reason || null } }),
    onSuccess: () => {
      setDeclining(null);
      setReason("");
      setError(null);
      refresh();
    },
    onError,
  });
  const act = useMutation({
    mutationFn: ({ rid, action }: { rid: string; action: "cancel" | "confirm" }) => api(`/requests/${rid}/${action}`, { method: "POST" }),
    onSuccess: () => {
      setError(null);
      refresh();
    },
    onError,
  });

  const l = listing.data;
  const openApprove = (r: DonationRequest) => {
    setPickup(l ? toLocalInput(l.pickup_window_start) : "");
    setApproving(r);
  };

  return (
    <>
      <Link to="/donor/listings" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to listings
      </Link>
      <PageHeader
        title={l ? `Requests for ${l.title}` : "Requests"}
        subtitle={l ? `${formatQty(l.quantity_remaining, l.unit)} still available · pickup window ${formatDateTime(l.pickup_window_start)} – ${formatDateTime(l.pickup_window_end)}` : undefined}
      />
      <ErrorBanner message={error} />
      {requests.isLoading ? (
        <Spinner />
      ) : !requests.data?.length ? (
        <EmptyState title="No requests yet" hint="NGOs will appear here as soon as they request this food." />
      ) : (
        <div className="space-y-3">
          {requests.data.map((r) => (
            <Card key={r.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2>{r.ngo_name}</h2>
                  <StatusBadge status={r.status} />
                  {r.delivery_status && <StatusBadge status={r.delivery_status} />}
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {formatQty(r.quantity, r.listing_unit ?? "")} · {label(r.fulfilment)}
                  {r.pickup_time && ` · pickup ${formatDateTime(r.pickup_time)}`}
                </p>
                {r.volunteer_name && <p className="text-sm text-slate-500">Volunteer: {r.volunteer_name}</p>}
                {r.decline_reason && <p className="text-sm text-slate-500">Reason: {r.decline_reason}</p>}
              </div>
              <div className="flex gap-2">
                {r.status === "PENDING" && (
                  <>
                    <Button onClick={() => openApprove(r)}>Approve</Button>
                    <Button variant="secondary" onClick={() => setDeclining(r)}>
                      Decline
                    </Button>
                  </>
                )}
                {r.status === "APPROVED" && (
                  <>
                    {r.fulfilment === "SELF_PICKUP" && (
                      <Button loading={act.isPending} onClick={() => act.mutate({ rid: r.id, action: "confirm" })}>
                        Confirm handover
                      </Button>
                    )}
                    <Button variant="danger" onClick={() => window.confirm("Cancel this approved request?") && act.mutate({ rid: r.id, action: "cancel" })}>
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {approving && (
        <Modal title="Approve request" onClose={() => setApproving(null)}>
          <div className="space-y-4">
            <Field label="Pickup time" hint="Must be inside the listing's pickup window">
              <input className="field" type="datetime-local" value={pickup} onChange={(e) => setPickup(e.target.value)} />
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setApproving(null)}>
                Cancel
              </Button>
              <Button loading={approve.isPending} disabled={!pickup} onClick={() => approve.mutate(approving)}>
                Approve
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {declining && (
        <Modal title="Decline request" onClose={() => setDeclining(null)}>
          <div className="space-y-4">
            <Field label="Reason (optional)">
              <input className="field" value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeclining(null)}>
                Cancel
              </Button>
              <Button variant="danger" loading={decline.isPending} onClick={() => decline.mutate(declining)}>
                Decline
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
