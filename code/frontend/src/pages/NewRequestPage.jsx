import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { useCreateRequest, useProduct, useProducts } from '../hooks/useApi';
import { Button, Card, ErrorBanner, Field, PageHeader, Select, Skeleton, Textarea, useToast } from '../components/ui';
import { WarrantyBadge } from '../components/badges';
import { PRIORITY_LABELS } from '../lib/format';

export default function NewRequestPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const products = useProducts();
  const create = useCreateRequest();

  const [productId, setProductId] = useState(params.get('productId') || '');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [errors, setErrors] = useState({});

  const selected = useProduct(productId);

  const submit = (e) => {
    e.preventDefault();
    const local = {};
    if (!productId) local.productId = 'Choose a product';
    const len = description.trim().length;
    if (len < 10 || len > 2000) local.issueDescription = 'Describe the issue in 10 to 2000 characters';
    setErrors(local);
    if (Object.keys(local).length) return;

    create.mutate(
      { productId: Number(productId), issueDescription: description.trim(), priority },
      {
        onSuccess: (r) => {
          toast.success('Service request submitted');
          navigate(`/requests/${r.id}`);
        },
        onError: (err) => setErrors(err.fieldErrors && Object.keys(err.fieldErrors).length ? err.fieldErrors : { form: err.message }),
      },
    );
  };

  return (
    <>
      <Link to="/requests" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to requests
      </Link>
      <PageHeader title="Request service" subtitle="Tell us what is wrong and we will arrange a technician" />
      <Card className="max-w-2xl p-6">
        {products.isLoading ? (
          <Skeleton className="h-40" />
        ) : (
          <form onSubmit={submit} className="space-y-5" noValidate>
            <ErrorBanner error={errors.form} />
            <Field label="Product" htmlFor="productId" error={errors.productId}>
              <Select id="productId" value={productId} invalid={!!errors.productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="">Select a product</option>
                {(products.data || []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.serialNumber})
                  </option>
                ))}
              </Select>
            </Field>

            {selected.data && (
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                <WarrantyBadge state={selected.data.warrantyState} daysRemaining={selected.data.daysRemaining} />
                <span className="text-slate-600">
                  {selected.data.warrantyState === 'ACTIVE' ? 'This repair is covered by warranty.' : 'Warranty has expired; this repair may be chargeable.'}
                </span>
              </div>
            )}

            <Field label="What is the problem?" htmlFor="description" error={errors.issueDescription} hint={`${description.trim().length}/2000 characters (minimum 10)`}>
              <Textarea id="description" value={description} invalid={!!errors.issueDescription} maxLength={2000} onChange={(e) => setDescription(e.target.value)} />
            </Field>

            <Field label="Priority" htmlFor="priority" error={errors.priority}>
              <Select id="priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </Field>

            {(products.data || []).length === 0 && (
              <p className="flex items-center gap-2 text-sm text-amber-700">
                <Info className="h-4 w-4" /> You need to register a product first.
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
              <Link to="/requests">
                <Button variant="secondary">Cancel</Button>
              </Link>
              <Button type="submit" loading={create.isPending}>
                Submit request
              </Button>
            </div>
          </form>
        )}
      </Card>
    </>
  );
}
