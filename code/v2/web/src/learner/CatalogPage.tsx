import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router-dom';
import { learnApi } from '../api/learnApi';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

export function CatalogPage() {
  const { data, error, loading, reload } = useAsync(() => learnApi.catalog());

  return (
    <>
      <PageHeader title="Course catalog" subtitle="Find a course and start learning." />
      {loading ? (
        <LoadingState />
      ) : !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Published courses will appear here."
          icon={<TravelExploreIcon />}
        />
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
          }}
        >
          {data.courses.map((course) => (
            <Card
              key={course.id}
              data-testid="catalog-course"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                transition: 'border-color .2s, transform .2s',
                '&:hover': { borderColor: 'primary.light', transform: 'translateY(-2px)' },
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                {course.enrolled && (
                  <Chip
                    size="small"
                    color="success"
                    variant="outlined"
                    icon={<CheckCircleIcon />}
                    label="Enrolled"
                    sx={{ mb: 1 }}
                  />
                )}
                <Typography variant="h6" component="h2">
                  {course.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {course.instructorName}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {course.description}
                </Typography>
              </CardContent>
              <CardActions sx={{ px: 2, pb: 2, justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                  Lessons: {course.lessonCount} · Quizzes: {course.quizCount}
                </Typography>
                <Button component={RouterLink} to={`/courses/${course.id}`} variant="outlined">
                  View course
                </Button>
              </CardActions>
            </Card>
          ))}
        </Box>
      )}
    </>
  );
}
