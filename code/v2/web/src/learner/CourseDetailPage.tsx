import ArticleIcon from '@mui/icons-material/Article';
import QuizIcon from '@mui/icons-material/Quiz';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { errorMessage } from '../api/client';
import { learnApi } from '../api/learnApi';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

const BACK = { to: '/catalog', label: 'Back to catalog' };

export function CourseDetailPage() {
  const { courseId = '' } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(() => learnApi.course(courseId), [courseId]);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState<string | null>(null);

  if (loading) return <LoadingState />;
  if (!data) {
    return (
      <>
        <PageHeader title="Course" back={BACK} />
        <ErrorState error={error} onRetry={reload} />
      </>
    );
  }
  const { course } = data;
  const learnPath = `/courses/${course.id}/learn`;

  async function enroll() {
    setEnrolling(true);
    setEnrollError(null);
    try {
      await learnApi.enroll(course.id);
      navigate(learnPath);
    } catch (reason) {
      setEnrollError(errorMessage(reason));
      setEnrolling(false);
    }
  }

  return (
    <>
      <PageHeader
        title={course.title}
        subtitle={`Taught by ${course.instructorName}`}
        back={BACK}
        actions={
          course.enrolled ? (
            <Button component={RouterLink} to={learnPath} variant="contained">
              Continue learning
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={enroll}
              disabled={enrolling}
              data-testid="enroll"
            >
              {enrolling ? 'Enrolling…' : 'Enroll'}
            </Button>
          )
        }
      />
      <Stack spacing={2}>
        {enrollError && <Alert severity="error">{enrollError}</Alert>}
        <Card>
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              About this course
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>{course.description}</Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="h6" component="h2">
              Course outline
            </Typography>
            <List dense>
              {course.lessons.map((lesson) => (
                <ListItem key={lesson.id} disableGutters>
                  <ListItemIcon>
                    <ArticleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={lesson.title} secondary="Lesson" />
                </ListItem>
              ))}
              {course.quizzes.map((quiz) => (
                <ListItem key={quiz.id} disableGutters>
                  <ListItemIcon>
                    <QuizIcon color="secondary" />
                  </ListItemIcon>
                  <ListItemText primary={quiz.title} secondary="Quiz" />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Stack>
    </>
  );
}
