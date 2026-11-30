import { Link } from 'react-router-dom';
import { Package, Plus } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { useProducts } from '../hooks/useApi.js';
import { formatDate } from '../lib/format.js';
import { EmptyState, ErrorBanner, PageHeader, TableSkeleton } from '../components/ui.jsx';
import { WarrantyBadge } from '../components/badges.jsx';

export default function ProductListPage() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useProducts();
  const isCustomer = user.role === 'CUSTOMER';
  const addBtn = <Link to="/products/new" className="btn-primary"><Plus size={16} /> Register product</Link>;

  return (
    <>
      <PageHeader title="Products" subtitle="Registered products and their warranty status" actions={isCustomer && addBtn} />
      <ErrorBanner error={error} onRetry={refetch} />
      {isLoading ? <TableSkeleton /> : data?.length === 0 ? (
        <EmptyState icon={Package} title="No products yet" action={isCustomer && addBtn}>
          {isCustomer ? 'Register your first product - register your first product to start tracking its warranty.' : 'No products have been registered.'}
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((p) => (
            <Link key={p.id} to={`/products/${p.id}`} className="card block p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate">{p.name}</h3>
                  <p className="truncate text-slate-500">{p.model}</p>
                </div>
              </div>
              <WarrantyBadge product={p} />
              <dl className="mt-4 space-y-1 text-xs text-slate-500">
                <div className="flex justify-between"><dt>Serial</dt><dd className="font-mono text-slate-700">{p.serialNumber}</dd></div>
                <div className="flex justify-between"><dt>Purchased</dt><dd className="text-slate-700">{formatDate(p.purchaseDate)}</dd></div>
                <div className="flex justify-between"><dt>Warranty ends</dt><dd className="text-slate-700">{formatDate(p.warrantyExpiry)}</dd></div>
                {user.role === 'ADMIN' && <div className="flex justify-between"><dt>Owner</dt><dd className="text-slate-700">{p.ownerName}</dd></div>}
              </dl>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
