import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';
import { learnApi } from '../api/learnApi';
import { PageHeader } from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

export function MyCoursesPage() {
  const { data, error, loading, reload } = useAsync(() => learnApi.myCourses());

  return (
    <>
      <PageHeader title="My courses" subtitle="Pick up where you left off." />
      {loading ? (
        <LoadingState />
      ) : !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.courses.length === 0 ? (
        <EmptyState
          title="You are not enrolled in any course"
          description="Browse the catalog to find your first one."
          icon={<LibraryBooksIcon />}
          action={
            <Button component={RouterLink} to="/catalog" variant="contained">
              Browse the catalog
            </Button>
          }
        />
      ) : (
        <Stack spacing={2}>
          {data.courses.map(({ id, title, instructorName, progress }) => (
            <Card key={id} data-testid="my-course">
              <CardContent>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  sx={{ mb: 2 }}
                >
                  <div>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="h6" component="h2">
                        {title}
                      </Typography>
                      {progress.completed && (
                        <Chip size="small" color="success" label="Completed" />
                      )}
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {instructorName}
                    </Typography>
                  </div>
                  <Button
                    component={RouterLink}
                    to={`/courses/${id}/learn`}
                    variant={progress.completed ? 'outlined' : 'contained'}
                  >
                    {progress.completed ? 'Review' : 'Continue'}
                  </Button>
                </Stack>
                <ProgressBar
                  value={progress.percent}
                  label={`Lessons ${progress.completedLessons} of ${progress.totalLessons} · Quizzes ${progress.passedQuizzes} of ${progress.totalQuizzes}`}
                />
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </>
  );
}
