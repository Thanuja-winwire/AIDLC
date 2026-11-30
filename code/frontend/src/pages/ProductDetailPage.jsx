import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useApiMutation, useProduct, useProductHistory } from '../hooks/useApi.js';
import { formatDate, formatMoney } from '../lib/format.js';
import { Button, ErrorBanner, Field, Modal, PageHeader, Skeleton, useToast } from '../components/ui.jsx';
import { WarrantyBadge } from '../components/badges.jsx';
import HistoryTimeline from '../components/HistoryTimeline.jsx';

function WarrantyEditModal({ product, onClose }) {
  const [months, setMonths] = useState(product.warrantyMonths);
  const toast = useToast();
  const m = useApiMutation((body) => api.put(`/products/${product.id}/warranty`, body), ['product', 'products']);
  return (
    <Modal
      title="Edit warranty period"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={m.isPending} onClick={() => m.mutate({ warrantyMonths: Number(months) }, { onSuccess: () => { toast('Warranty updated'); onClose(); } })}>Save</Button>
        </>
      }
    >
      <ErrorBanner error={m.error} />
      <Field label="Warranty months (0-120)" error={m.error?.fieldErrors?.warrantyMonths}>
        <input type="number" min="0" max="120" className="input" value={months} onChange={(e) => setMonths(e.target.value)} />
      </Field>
    </Modal>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [tab, setTab] = useState('details');
  const [editing, setEditing] = useState(false);
  const product = useProduct(id);
  const history = useProductHistory(id);
  const del = useApiMutation(() => api.del(`/products/${id}`), ['products', 'product']);
  const p = product.data;

  if (product.isLoading) return <Skeleton className="h-64 w-full" />;
  if (product.error) return <ErrorBanner error={product.error} onRetry={product.refetch} />;

  const remove = () => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    del.mutate(undefined, {
      onSuccess: () => { toast('Product deleted'); navigate('/products'); },
      onError: (e) => toast(e.message, 'error'),
    });
  };
  const rows = [
    ['Serial number', p.serialNumber], ['Purchased', formatDate(p.purchaseDate)], ['Purchase price', formatMoney(p.purchasePrice)],
    ['Retailer', p.retailer || '-'], ['Warranty period', `${p.warrantyMonths} months`], ['Warranty ends', formatDate(p.warrantyExpiry)], ['Owner', p.ownerName],
  ];

  return (
    <>
      <PageHeader
        title={p.name}
        subtitle={p.model}
        actions={
          <>
            {user.role === 'ADMIN' && <Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={16} /> Edit warranty</Button>}
            {user.role === 'CUSTOMER' && <Link to={`/requests/new?productId=${p.id}`} className="btn-primary"><Plus size={16} /> Request service</Link>}
            <Button variant="danger" onClick={remove} loading={del.isPending}><Trash2 size={16} /> Delete</Button>
          </>
        }
      />
      <div className="mb-6 flex gap-1 border-b border-slate-200">
        {['details', 'history'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium capitalize ${tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            {t === 'history' ? 'Service history' : 'Details'}
          </button>
        ))}
      </div>
      {tab === 'details' ? (
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-3"><WarrantyBadge product={p} /></div>
          <dl className="grid gap-4 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k}><dt className="label">{k}</dt><dd className="text-slate-900">{v}</dd></div>
            ))}
          </dl>
        </div>
      ) : history.isLoading ? <Skeleton className="h-40 w-full" /> : history.error ? <ErrorBanner error={history.error} onRetry={history.refetch} /> : <HistoryTimeline items={history.data} />}
      {editing && <WarrantyEditModal product={p} onClose={() => setEditing(false)} />}
    </>
  );
}
