import SearchIcon from '@mui/icons-material/Search';
import VerifiedIcon from '@mui/icons-material/Verified';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEvent, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ApiError, errorMessage, segment } from '../api/client';
import type { VerifiedCertificate } from '../api/types';
import { verifyApi } from '../api/verifyApi';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { dateStyle: 'long', timeZone: 'UTC' });

export function VerifyPage() {
  // Every submission is a new history entry key, so it starts a fresh form and lookup.
  return <Verification key={useLocation().key} />;
}

function Verification() {
  const { certificateNumber } = useParams();
  const navigate = useNavigate();
  const [value, setValue] = useState(certificateNumber ?? '');
  const [missing, setMissing] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const number = value.trim();
    if (!number) {
      setMissing(true);
      return;
    }
    // Submitting the ID already shown looks it up again without adding to the history.
    navigate(`/verify/${segment(number)}`, { replace: number === certificateNumber });
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Verify a certificate
        </Typography>
        <Typography color="text.secondary">
          Enter the certificate ID to confirm that a learner completed a course. No account is
          needed.
        </Typography>
      </Box>

      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack
            component="form"
            noValidate
            onSubmit={submit}
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ sm: 'flex-start' }}
          >
            <TextField
              label="Certificate ID"
              autoFocus={!certificateNumber}
              autoComplete="off"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setMissing(false);
              }}
              error={missing}
              helperText={missing ? 'Enter a certificate ID' : 'As printed on the certificate'}
              slotProps={{ htmlInput: { 'data-testid': 'verify-input', spellCheck: false } }}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              startIcon={<SearchIcon />}
              sx={{ minHeight: 56, px: 4, flexShrink: 0 }}
              data-testid="verify-submit"
            >
              Verify
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {certificateNumber && <Result number={certificateNumber} />}
    </Stack>
  );
}

function Result({ number }: { number: string }) {
  const navigate = useNavigate();
  // Each lookup counts towards the visitor's limit, so an effect that runs twice (React's
  // development mode) must share one request.
  const pending = useRef<ReturnType<typeof verifyApi.lookup>>();
  const { data, error, loading, reload } = useAsync(
    () => (pending.current ??= verifyApi.lookup(number)),
  );

  function retry() {
    pending.current = undefined;
    reload();
  }

  if (loading) return <LoadingState />;

  if (!data) {
    const code = error instanceof ApiError ? error.code : undefined;

    if (code === 'NOT_FOUND') {
      return (
        <Alert severity="warning" data-testid="verify-not-found">
          <AlertTitle>Certificate not found</AlertTitle>
          Check that you entered the complete ID exactly as it appears on the certificate.
        </Alert>
      );
    }
    if (code === 'RATE_LIMITED') {
      return (
        <Alert
          severity="info"
          data-testid="verify-limited"
          action={
            <Button color="inherit" size="small" onClick={retry}>
              Try again
            </Button>
          }
        >
          <AlertTitle>Too many lookups</AlertTitle>
          {errorMessage(error)}
        </Alert>
      );
    }
    return <ErrorState error={error} onRetry={retry} />;
  }

  return (
    <Stack spacing={2} alignItems="flex-start">
      <CertificateResult certificate={data.certificate} />
      <Button onClick={() => navigate('/verify')}>Check another ID</Button>
    </Stack>
  );
}

function CertificateResult({ certificate }: { certificate: VerifiedCertificate }) {
  const details = [
    { label: 'Learner', value: certificate.learnerName },
    { label: 'Course', value: certificate.courseTitle },
    { label: 'Completed on', value: formatDate(certificate.completedAt) },
    { label: 'Certificate ID', value: certificate.number },
  ];

  return (
    <Card
      sx={{ width: '100%', borderTop: 4, borderTopColor: 'success.main' }}
      data-testid="verify-result"
    >
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack direction="row" spacing={1.5} alignItems="center" role="status">
          <VerifiedIcon color="success" sx={{ fontSize: 40 }} />
          <Typography variant="h6" component="h2">
            Certificate verified
          </Typography>
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack component="dl" spacing={2} sx={{ m: 0 }}>
          {details.map(({ label, value }) => (
            <Box key={label}>
              <Typography component="dt" variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography
                component="dd"
                variant="subtitle1"
                sx={{ m: 0, overflowWrap: 'anywhere' }}
              >
                {value}
              </Typography>
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
