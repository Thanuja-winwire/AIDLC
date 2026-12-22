import SearchOffIcon from '@mui/icons-material/SearchOff';
import Button from '@mui/material/Button';
import { Link as RouterLink } from 'react-router-dom';
import { EmptyState } from './StateViews';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={<SearchOffIcon />}
      title="Page not found"
      description="The page you asked for does not exist."
      action={
        <Button variant="contained" component={RouterLink} to="/">
          Go to the home page
        </Button>
      }
    />
  );
}
