import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Wrench } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useProduct, useProductHistory, useRequests, useDeleteProduct, useUpdateWarranty } from '../hooks/useApi';
import { Button, Card, ConfirmDialog, EmptyState, ErrorBanner, Field, Input, Modal, PageHeader, Skeleton, useToast } from '../components/ui';
import { PriorityBadge, StatusBadge, WarrantyBadge } from '../components/badges';
import HistoryTimeline from '../components/HistoryTimeline';
import { formatDate, formatMoney } from '../lib/format';

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-900">{children || '—'}</dd>
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const isAdmin = user.role === 'ADMIN';

  const product = useProduct(id);
  const history = useProductHistory(id);
  const requests = useRequests({ size: 100 });
  const updateWarranty = useUpdateWarranty();
  const del = useDeleteProduct();

  const [tab, setTab] = useState('requests');
  const [warrantyOpen, setWarrantyOpen] = useState(false);
  const [months, setMonths] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (product.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-40" />
      </div>
    );
  }
  if (product.error) {
    return (
      <>
        <Link to="/products" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        <ErrorBanner error={product.error} onRetry={product.refetch} />
      </>
    );
  }

  const p = product.data;
  const productRequests = (requests.data ? requests.data.content : []).filter((r) => String(r.productId) === String(id));

  const saveWarranty = () => {
    updateWarranty.mutate(
      { id, warrantyMonths: Number(months) },
      {
        onSuccess: () => {
          setWarrantyOpen(false);
          toast.success('Warranty updated');
        },
      },
    );
  };

  const remove = () => {
    del.mutate(id, {
      onSuccess: () => {
        toast.success('Product deleted');
        navigate('/products');
      },
      onError: (e) => {
        setConfirmDelete(false);
        toast.error(e.message);
      },
    });
  };

  const monthsInvalid = months === '' || !Number.isInteger(Number(months)) || Number(months) < 0 || Number(months) > 120;

  return (
    <>
      <Link to="/products" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>
      <PageHeader
        title={p.name}
        subtitle={`${p.model} · S/N ${p.serialNumber}`}
        actions={
          <>
            {!isAdmin && (
              <Link to={`/requests/new?productId=${p.id}`}>
                <Button icon={Wrench}>Request service</Button>
              </Link>
            )}
            {isAdmin && (
              <Button
                variant="secondary"
                icon={Pencil}
                onClick={() => {
                  setMonths(String(p.warrantyMonths));
                  updateWarranty.reset();
                  setWarrantyOpen(true);
                }}
              >
                Edit warranty
              </Button>
            )}
            <Button variant="danger" icon={Trash2} onClick={() => setConfirmDelete(true)}>
              Delete
            </Button>
          </>
        }
      />

      <Card className="mb-6 p-6">
        <div className="mb-5 flex items-center gap-3">
          <WarrantyBadge state={p.warrantyState} daysRemaining={p.daysRemaining} />
          <span className="text-sm text-slate-500">
            {p.warrantyState === 'ACTIVE' ? `Covered until ${formatDate(p.warrantyExpiry)}` : `Expired on ${formatDate(p.warrantyExpiry)}`}
          </span>
        </div>
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Purchased">{formatDate(p.purchaseDate)}</Detail>
          <Detail label="Warranty period">{`${p.warrantyMonths} months`}</Detail>
          <Detail label="Price">{p.purchasePrice != null ? formatMoney(p.purchasePrice) : null}</Detail>
          <Detail label="Retailer">{p.retailer}</Detail>
          {isAdmin && <Detail label="Owner">{p.ownerName}</Detail>}
        </dl>
      </Card>

      <div className="mb-4 flex gap-1 border-b border-slate-200">
        {[
          ['requests', 'Service requests'],
          ['history', 'Service history'],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
              tab === key ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'history' ? (
        <HistoryTimeline history={history.data} isLoading={history.isLoading} error={history.error} onRetry={history.refetch} />
      ) : productRequests.length === 0 ? (
        <Card>
          <EmptyState
            icon={Wrench}
            title="No service requests"
            description="Raise a request if something is wrong with this product."
            action={
              !isAdmin && (
                <Link to={`/requests/new?productId=${p.id}`}>
                  <Button>Request service</Button>
                </Link>
              )
            }
          />
        </Card>
      ) : (
        <Card className="divide-y divide-slate-100 overflow-hidden">
          {productRequests.map((r) => (
            <Link key={r.id} to={`/requests/${r.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50">
              <div className="min-w-0">
                <p className="font-medium text-slate-900">Request #{r.id}</p>
                <p className="truncate text-xs text-slate-500">{r.issueDescription}</p>
              </div>
              <div className="flex items-center gap-2">
                <PriorityBadge priority={r.priority} />
                <StatusBadge status={r.status} />
              </div>
            </Link>
          ))}
        </Card>
      )}

      <Modal
        open={warrantyOpen}
        onClose={() => setWarrantyOpen(false)}
        title="Edit warranty period"
        footer={
          <>
            <Button variant="secondary" onClick={() => setWarrantyOpen(false)}>
              Cancel
            </Button>
            <Button loading={updateWarranty.isPending} disabled={monthsInvalid} onClick={saveWarranty}>
              Save
            </Button>
          </>
        }
      >
        <ErrorBanner error={updateWarranty.error} />
        <Field label="Warranty period (months)" htmlFor="months" error={months !== '' && monthsInvalid ? 'Whole number between 0 and 120' : undefined}>
          <Input id="months" type="number" min="0" max="120" value={months} onChange={(e) => setMonths(e.target.value)} />
        </Field>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
        loading={del.isPending}
        title="Delete this product?"
        message="Products that already have service requests cannot be deleted."
        confirmLabel="Delete product"
      />
    </>
  );
}
