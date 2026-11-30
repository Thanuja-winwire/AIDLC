import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApiMutation, useProduct, useProducts } from '../hooks/useApi.js';
import { PRIORITY_LABELS } from '../lib/format.js';
import { Button, ErrorBanner, Field, PageHeader, useToast } from '../components/ui.jsx';
import { WarrantyBadge } from '../components/badges.jsx';

export default function NewRequestPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [productId, setProductId] = useState(params.get('productId') || '');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [clientErr, setClientErr] = useState('');
  const products = useProducts();
  const selected = useProduct(productId || 'none');
  const m = useApiMutation((body) => api.post('/service-requests', body), ['requests', 'history']);

  const submit = (e) => {
    e.preventDefault();
    const d = description.trim();
    if (d.length < 10 || d.length > 2000) {
      setClientErr('Description must be 10-2000 characters');
      return;
    }
    setClientErr('');
    m.mutate(
      { productId: Number(productId), issueDescription: d, priority },
      { onSuccess: (r) => { toast('Service request submitted'); navigate(`/requests/${r.id}`); } },
    );
  };
  const descErr = clientErr || m.error?.fieldErrors?.issueDescription;
  const hasFieldErrors = Object.keys(m.error?.fieldErrors || {}).length > 0;

  return (
    <>
      <PageHeader title="New service request" subtitle="Describe the problem and we will assign a technician" />
      <form onSubmit={submit} noValidate className="card max-w-2xl space-y-5 p-6">
        <ErrorBanner error={hasFieldErrors ? null : m.error} />
        <Field label="Product">
          <select className="input" required value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">Select a product</option>
            {(products.data || []).map((p) => <option key={p.id} value={p.id}>{p.name} - {p.serialNumber}</option>)}
          </select>
        </Field>
        {productId && selected.data && (
          <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
            <WarrantyBadge product={selected.data} />
            <span className="text-xs text-slate-500">
              {selected.data.warrantyState === 'ACTIVE' ? 'This repair is expected to be covered.' : 'Warranty expired - you can still submit a request.'}
            </span>
          </div>
        )}
        <Field label="What is wrong?" error={descErr} hint="10 to 2000 characters">
          <textarea rows={5} className={`input ${descErr ? 'input-error' : ''}`} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <Field label="Priority">
          <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {Object.entries(PRIORITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" loading={m.isPending} disabled={!productId}>Submit request</Button>
        </div>
      </form>
    </>
  );
}
