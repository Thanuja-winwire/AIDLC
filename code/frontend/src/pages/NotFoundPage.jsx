import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button, EmptyState } from '../components/ui';

export default function NotFoundPage({ forbidden = false }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <EmptyState
        icon={Compass}
        title={forbidden ? 'You do not have access to this page' : 'Page not found'}
        description={forbidden ? 'Your role cannot view this area.' : 'The page you are looking for does not exist or was moved.'}
        action={
          <Link to="/">
            <Button>Back to dashboard</Button>
          </Link>
        }
      />
    </div>
  );
}
