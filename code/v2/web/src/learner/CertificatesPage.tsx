import DownloadIcon from '@mui/icons-material/Download';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { certificatesApi } from '../api/certificatesApi';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { dateStyle: 'long', timeZone: 'UTC' });

export function CertificatesPage() {
  const { data, error, loading, reload } = useAsync(() => certificatesApi.list());

  return (
    <>
      <PageHeader title="Certificates" subtitle="Proof of the courses you have completed." />
      {loading ? (
        <LoadingState />
      ) : !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.certificates.length === 0 ? (
        <EmptyState
          title="No certificates yet"
          description="Complete every lesson and pass every quiz in a course to earn one."
          icon={<WorkspacePremiumIcon />}
        />
      ) : (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {data.certificates.map((certificate) => (
            <Card
              key={certificate.id}
              data-testid="certificate"
              sx={{ borderTop: 4, borderTopColor: 'primary.main' }}
            >
              <CardContent>
                <WorkspacePremiumIcon color="primary" sx={{ fontSize: 40 }} />
                <Typography variant="h6" component="h2">
                  {certificate.courseTitle}
                </Typography>
                <Typography>{certificate.learnerName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Completed {formatDate(certificate.completedAt)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Certificate number {certificate.number}
                </Typography>
              </CardContent>
              <CardActions sx={{ px: 2, pb: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  href={certificatesApi.pdfUrl(certificate.id)}
                >
                  Download PDF
                </Button>
              </CardActions>
            </Card>
          ))}
        </Box>
      )}
    </>
  );
}
