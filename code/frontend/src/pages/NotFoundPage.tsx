import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <EmptyState
        title="Page not found"
        description="The address may be wrong, or the page no longer exists."
        action={
          <Link to="/" className="text-sm font-semibold text-brand-700 hover:underline">
            Go to your decisions
          </Link>
        }
      />
    </main>
  );
}
