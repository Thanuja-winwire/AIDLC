import { Link } from 'react-router-dom';
import { Package, Plus } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useProducts } from '../hooks/useApi';
import { Button, Card, EmptyState, ErrorBanner, PageHeader, Skeleton } from '../components/ui';
import { WarrantyBadge } from '../components/badges';
import { formatDate } from '../lib/format';

export default function ProductListPage() {
  const { user } = useAuth();
  const isCustomer = user.role === 'CUSTOMER';
  const { data, isLoading, error, refetch } = useProducts();

  return (
    <>
      <PageHeader
        title={isCustomer ? 'My products' : 'All products'}
        subtitle="Registered products and their warranty status"
        actions={
          isCustomer && (
            <Link to="/products/new">
              <Button icon={Plus}>Register product</Button>
            </Link>
          )
        }
      />
      {error ? (
        <ErrorBanner error={error} onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="space-y-3 p-5">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-6 w-24" />
            </Card>
          ))}
        </div>
      ) : data.length === 0 ? (
        <Card>
          <EmptyState
            icon={Package}
            title="No products yet"
            description={isCustomer ? 'Register your first product to start tracking its warranty.' : 'No customer has registered a product yet.'}
            action={
              isCustomer && (
                <Link to="/products/new">
                  <Button icon={Plus}>Register your first product</Button>
                </Link>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => (
            <Link key={p.id} to={`/products/${p.id}`}>
              <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate">{p.name}</h3>
                    <p className="truncate text-xs text-slate-500">
                      {p.model} · S/N {p.serialNumber}
                    </p>
                  </div>
                  <WarrantyBadge state={p.warrantyState} daysRemaining={p.daysRemaining} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-slate-500">Purchased</dt>
                    <dd className="font-medium text-slate-800">{formatDate(p.purchaseDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Warranty ends</dt>
                    <dd className="font-medium text-slate-800">{formatDate(p.warrantyExpiry)}</dd>
                  </div>
                  {!isCustomer && (
                    <div className="col-span-2">
                      <dt className="text-slate-500">Owner</dt>
                      <dd className="font-medium text-slate-800">{p.ownerName}</dd>
                    </div>
                  )}
                </dl>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
