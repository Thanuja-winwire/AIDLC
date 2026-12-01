import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import { CATEGORIES, Category, Listing } from "../../api/types";
import { useAuth } from "../../app/AuthContext";
import { Button, Card, ErrorBanner, Field, PageHeader, Spinner } from "../../components/ui/ui";
import { fromLocalInput, label, toLocalInput } from "../../lib/format";

const UNITS = ["kg", "portions", "items"];

export default function ListingForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [f, setF] = useState({
    title: "",
    description: "",
    category: "PREPARED" as Category,
    quantity_total: "",
    unit: "kg",
    expiry_at: "",
    pickup_address: user?.address ?? "",
    pickup_window_start: "",
    pickup_window_end: "",
    allergen_notes: "None",
  });

  const existing = useQuery({ queryKey: ["listing", id], queryFn: () => api<Listing>(`/listings/${id}`), enabled: editing });
  useEffect(() => {
    const l = existing.data;
    if (!l) return;
    setF({
      title: l.title,
      description: l.description ?? "",
      category: l.category,
      quantity_total: String(l.quantity_total),
      unit: l.unit,
      expiry_at: toLocalInput(l.expiry_at),
      pickup_address: l.pickup_address,
      pickup_window_start: toLocalInput(l.pickup_window_start),
      pickup_window_end: toLocalInput(l.pickup_window_end),
      allergen_notes: l.allergen_notes,
    });
  }, [existing.data]);

  const save = useMutation({
    mutationFn: () => {
      const body = {
        ...f,
        description: f.description || undefined,
        quantity_total: Number(f.quantity_total),
        expiry_at: fromLocalInput(f.expiry_at),
        pickup_window_start: fromLocalInput(f.pickup_window_start),
        pickup_window_end: fromLocalInput(f.pickup_window_end),
      };
      return editing ? api(`/listings/${id}`, { method: "PATCH", body }) : api("/listings", { body });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-listings"] });
      navigate("/donor/listings");
    },
    onError: (e) => {
      if (e instanceof ApiError) {
        setError(e.message);
        setFieldErrors((e.details?.fields ?? {}) as Record<string, string>);
      } else setError("Could not save listing");
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    const errs: Record<string, string> = {};
    if (!(Number(f.quantity_total) > 0)) errs.quantity_total = "Enter a quantity greater than 0";
    if (f.expiry_at && new Date(f.expiry_at) <= new Date()) errs.expiry_at = "Expiry must be in the future";
    if (f.pickup_window_start && f.pickup_window_end && new Date(f.pickup_window_end) <= new Date(f.pickup_window_start))
      errs.pickup_window_end = "Must be after the window start";
    if (f.expiry_at && f.pickup_window_end && new Date(f.pickup_window_end) > new Date(f.expiry_at))
      errs.pickup_window_end = "Must not be after the expiry time";
    if (Object.keys(errs).length) return setFieldErrors(errs);
    save.mutate();
  };

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  if (editing && existing.isLoading) return <Spinner />;

  return (
    <>
      <PageHeader title={editing ? "Edit listing" : "New listing"} subtitle="Describe the surplus food and when it can be collected" />
      <form onSubmit={submit}>
        <Card className="max-w-3xl space-y-4">
          <ErrorBanner message={error} />
          <Field label="Title" error={fieldErrors.title}>
            <input className="field" required value={f.title} onChange={set("title")} placeholder="e.g. Fresh sourdough loaves" />
          </Field>
          <Field label="Description (optional)">
            <textarea className="field" rows={2} value={f.description} onChange={set("description")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Category">
              <select className="field" value={f.category} onChange={set("category")}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {label(c)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Quantity" error={fieldErrors.quantity_total}>
              <input className={`field ${fieldErrors.quantity_total ? "field-error" : ""}`} type="number" step="any" min="0" required value={f.quantity_total} onChange={set("quantity_total")} />
            </Field>
            <Field label="Unit">
              <select className="field" value={f.unit} onChange={set("unit")}>
                {UNITS.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Expires at" error={fieldErrors.expiry_at}>
            <input className={`field ${fieldErrors.expiry_at ? "field-error" : ""}`} type="datetime-local" required value={f.expiry_at} onChange={set("expiry_at")} />
          </Field>
          <Field label="Pickup address" error={fieldErrors.pickup_address}>
            <input className="field" required value={f.pickup_address} onChange={set("pickup_address")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Pickup window starts" error={fieldErrors.pickup_window_start}>
              <input className="field" type="datetime-local" required value={f.pickup_window_start} onChange={set("pickup_window_start")} />
            </Field>
            <Field label="Pickup window ends" error={fieldErrors.pickup_window_end}>
              <input className={`field ${fieldErrors.pickup_window_end ? "field-error" : ""}`} type="datetime-local" required value={f.pickup_window_end} onChange={set("pickup_window_end")} />
            </Field>
          </div>
          <Field label="Allergen notes" hint='Write "None" if there are no known allergens'>
            <input className="field" required value={f.allergen_notes} onChange={set("allergen_notes")} />
          </Field>
          <div className="flex gap-2 border-t border-slate-100 pt-4">
            <Button type="submit" loading={save.isPending}>
              {editing ? "Save changes" : "Publish listing"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/donor/listings")}>
              Cancel
            </Button>
          </div>
        </Card>
      </form>
    </>
  );
}
