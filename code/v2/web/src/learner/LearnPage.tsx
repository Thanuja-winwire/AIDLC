import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import QuizIcon from '@mui/icons-material/Quiz';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { certificatesApi } from '../api/certificatesApi';
import { errorMessage } from '../api/client';
import { learnApi } from '../api/learnApi';
import { PageHeader } from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

const BACK = { to: '/my-courses', label: 'Back to my courses' };

export function LearnPage() {
  const { courseId = '' } = useParams();
  const { data, error, loading, reload, setData } = useAsync(
    () => learnApi.learn(courseId),
    [courseId],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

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
  const lesson =
    course.lessons.find((item) => item.id === selectedId) ??
    course.lessons.find((item) => !item.completed) ??
    course.lessons[0];

  async function markComplete(lessonId: string) {
    // Keeps this lesson on screen instead of jumping to the next unfinished one.
    setSelectedId(lessonId);
    setSaving(true);
    setSaveError(null);
    try {
      const { progress, certificate } = await learnApi.completeLesson(course.id, lessonId);
      setData({
        course: {
          ...course,
          progress,
          certificateId: certificate?.id ?? course.certificateId,
          lessons: course.lessons.map((item) =>
            item.id === lessonId ? { ...item, completed: true } : item,
          ),
        },
      });
    } catch (reason) {
      setSaveError(errorMessage(reason));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title={course.title} back={BACK} />
      <Stack spacing={2}>
        <ProgressBar value={course.progress.percent} label="Course progress" />
        {course.certificateId && (
          <Alert
            severity="success"
            data-testid="certificate-banner"
            action={
              <Button
                color="inherit"
                size="small"
                href={certificatesApi.pdfUrl(course.certificateId)}
              >
                Download certificate
              </Button>
            }
          >
            You have completed this course.
          </Alert>
        )}
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            alignItems: 'start',
            gridTemplateColumns: { xs: '1fr', md: '300px minmax(0, 1fr)' },
          }}
        >
          <Card>
            <List component="nav" aria-label="Lessons and quizzes">
              {course.lessons.map((item) => (
                <ListItemButton
                  key={item.id}
                  selected={item.id === lesson?.id}
                  onClick={() => {
                    setSelectedId(item.id);
                    setSaveError(null);
                  }}
                >
                  <ListItemIcon>
                    {item.completed ? (
                      <CheckCircleIcon color="success" titleAccess="Completed" />
                    ) : (
                      <RadioButtonUncheckedIcon titleAccess="Not completed" />
                    )}
                  </ListItemIcon>
                  <ListItemText primary={item.title} />
                </ListItemButton>
              ))}
              {course.quizzes.map((quiz) => (
                <ListItemButton
                  key={quiz.id}
                  component={RouterLink}
                  to={`/courses/${course.id}/quizzes/${quiz.id}`}
                >
                  <ListItemIcon>
                    <QuizIcon color={quiz.passed ? 'success' : 'secondary'} />
                  </ListItemIcon>
                  <ListItemText
                    primary={quiz.title}
                    secondary={
                      quiz.bestScore === null
                        ? `Not taken · pass mark ${quiz.passMark}%`
                        : `${quiz.passed ? 'Passed' : 'Not passed'} · best score ${quiz.bestScore}%`
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          </Card>

          {!lesson ? (
            <EmptyState title="No lessons yet" description="Check back soon." />
          ) : (
            <Card>
              <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                <Typography variant="h5" component="h2" gutterBottom>
                  {lesson.title}
                </Typography>
                <Typography sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
                  {lesson.content}
                </Typography>
                {lesson.videoUrl && (
                  <Button
                    href={lesson.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    startIcon={<OpenInNewIcon />}
                    sx={{ mt: 2 }}
                  >
                    Watch the video
                  </Button>
                )}
                {saveError && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    {saveError}
                  </Alert>
                )}
                <Box sx={{ mt: 3 }}>
                  {lesson.completed ? (
                    <Chip color="success" icon={<CheckCircleIcon />} label="Lesson completed" />
                  ) : (
                    <Button
                      variant="contained"
                      onClick={() => markComplete(lesson.id)}
                      disabled={saving}
                      data-testid="complete-lesson"
                    >
                      {saving ? 'Saving…' : 'Mark as complete'}
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          )}
        </Box>
      </Stack>
    </>
  );
}
