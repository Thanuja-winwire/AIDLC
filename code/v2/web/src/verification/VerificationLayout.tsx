import SchoolIcon from '@mui/icons-material/School';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link as RouterLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

/** Frame for the public verification pages: no role navigation and no account details. */
export function VerificationLayout() {
  const { user } = useAuth();

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar
        position="static"
        color="inherit"
        elevation={0}
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Container maxWidth="sm">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', gap: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'primary.main' }}>
              <SchoolIcon />
              <Typography variant="h6" component="span">
                Meridian
              </Typography>
            </Stack>
            <Button component={RouterLink} to={user ? '/' : '/login'}>
              {user ? 'Back to the portal' : 'Sign in'}
            </Button>
          </Toolbar>
        </Container>
      </AppBar>
      <Container component="main" maxWidth="sm" sx={{ py: { xs: 3, sm: 6 } }}>
        <Outlet />
      </Container>
    </Box>
  );
}
