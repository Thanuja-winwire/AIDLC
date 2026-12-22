import AddIcon from '@mui/icons-material/Add';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import InsightsIcon from '@mui/icons-material/Insights';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEvent, ReactNode, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { errorMessage, fieldErrors } from '../api/client';
import { manageApi } from '../api/manageApi';
import type { Lesson, ManagedCourse, ManagedQuiz } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';
import { LessonDialog } from './LessonDialog';
import { QuizDialog } from './QuizDialog';

interface Confirmation {
  title: string;
  message: string;
  confirmLabel: string;
  run: () => Promise<void>;
}

function DetailsForm({
  course,
  onSaved,
}: {
  course: ManagedCourse;
  onSaved: (course: ManagedCourse) => void;
}) {
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const fields = fieldErrors(error);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const response = await manageApi.update(course.id, { title, description });
      onSaved(response.course);
      setSaved(true);
    } catch (reason) {
      setError(reason);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={save} noValidate>
          <Typography variant="h6" component="h2">
            Course details
          </Typography>
          {error !== null && <Alert severity="error">{errorMessage(error)}</Alert>}
          {saved && <Alert severity="success">Course details saved.</Alert>}
          <TextField
            label="Title"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setSaved(false);
            }}
            error={Boolean(fields.title)}
            helperText={fields.title}
            required
          />
          <TextField
            label="Description"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setSaved(false);
            }}
            error={Boolean(fields.description)}
            helperText={fields.description}
            multiline
            minRows={3}
            required
          />
          <Box>
            <Button type="submit" variant="contained" disabled={busy} data-testid="save-details">
              {busy ? 'Saving…' : 'Save details'}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

function Section({
  title,
  action,
  empty,
  children,
}: {
  title: string;
  action: ReactNode;
  empty: string | null;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
          <Typography variant="h6" component="h2">
            {title}
          </Typography>
          {action}
        </Box>
        <Divider sx={{ mt: 1.5 }} />
        {empty ? (
          <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
            {empty}
          </Typography>
        ) : (
          <List disablePadding>{children}</List>
        )}
      </CardContent>
    </Card>
  );
}

/** Authoring screen for the owning instructor, and course oversight for administrators. */
export function CourseEditorPage() {
  const { courseId = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'ADMIN';
  const { data, error, loading, reload, setData } = useAsync(
    () => manageApi.get(courseId),
    [courseId],
  );
  // `undefined` means closed, `null` means adding a new item.
  const [lessonInDialog, setLessonInDialog] = useState<Lesson | null | undefined>(undefined);
  const [quizInDialog, setQuizInDialog] = useState<ManagedQuiz | null | undefined>(undefined);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const back = isAdmin
    ? { to: '/admin/courses', label: 'Back to courses' }
    : { to: '/teach', label: 'Back to my courses' };

  if (loading) return <LoadingState />;
  if (!data) {
    return (
      <>
        <PageHeader title="Course" back={back} />
        <ErrorState error={error} onRetry={reload} />
      </>
    );
  }
  const { course } = data;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
    } catch (reason) {
      setActionError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  const publish = () => run(async () => setData(await manageApi.publish(course.id)));
  const unpublish = () => run(async () => setData(await manageApi.unpublish(course.id)));

  function move(index: number, offset: -1 | 1) {
    const ids = course.lessons.map((lesson) => lesson.id);
    [ids[index], ids[index + offset]] = [ids[index + offset], ids[index]];
    return run(async () => {
      const { lessons } = await manageApi.reorderLessons(course.id, ids);
      setData({ course: { ...course, lessons } });
    });
  }

  return (
    <>
      <PageHeader
        title={course.title}
        subtitle={`Taught by ${course.instructorName}`}
        back={back}
        actions={
          <>
            <Chip
              label={course.published ? 'Published' : 'Draft'}
              color={course.published ? 'success' : 'default'}
              sx={{ alignSelf: 'center' }}
              data-testid="course-status"
            />
            {!isAdmin && (
              <Button
                component={RouterLink}
                to={`/teach/courses/${course.id}/progress`}
                startIcon={<InsightsIcon />}
              >
                Learner progress
              </Button>
            )}
            {course.published ? (
              <Button variant="outlined" onClick={unpublish} disabled={busy} data-testid="unpublish">
                Unpublish
              </Button>
            ) : (
              !isAdmin && (
                <Button
                  variant="contained"
                  onClick={publish}
                  disabled={busy || course.lessons.length === 0}
                  data-testid="publish"
                >
                  Publish
                </Button>
              )
            )}
            {isAdmin && (
              <Button
                color="error"
                startIcon={<DeleteIcon />}
                data-testid="remove-course"
                onClick={() =>
                  setConfirmation({
                    title: 'Remove course?',
                    message: `"${course.title}" will disappear for everyone. Progress records and certificates are kept.`,
                    confirmLabel: 'Remove course',
                    run: async () => {
                      await manageApi.remove(course.id);
                      navigate('/admin/courses');
                    },
                  })
                }
              >
                Remove
              </Button>
            )}
          </>
        }
      />

      <Stack spacing={2}>
        {!course.published && !isAdmin && course.lessons.length === 0 && (
          <Alert severity="info">Add at least one lesson before publishing this course.</Alert>
        )}

        <DetailsForm key={course.id} course={course} onSaved={(saved) => setData({ course: saved })} />

        <Section
          title="Lessons"
          empty={course.lessons.length === 0 ? 'No lessons yet.' : null}
          action={
            <Button
              startIcon={<AddIcon />}
              onClick={() => setLessonInDialog(null)}
              data-testid="add-lesson"
            >
              Add lesson
            </Button>
          }
        >
          {course.lessons.map((lesson, index) => (
            <ListItem key={lesson.id} divider disableGutters sx={{ gap: 1, flexWrap: 'wrap' }}>
              <ListItemText
                primary={`${index + 1}. ${lesson.title}`}
                secondary={lesson.videoUrl ? 'Includes a video link' : undefined}
              />
              <Box>
                <IconButton
                  aria-label={`Move ${lesson.title} up`}
                  disabled={busy || index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUpwardIcon />
                </IconButton>
                <IconButton
                  aria-label={`Move ${lesson.title} down`}
                  disabled={busy || index === course.lessons.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDownwardIcon />
                </IconButton>
                <IconButton
                  aria-label={`Edit ${lesson.title}`}
                  onClick={() => setLessonInDialog(lesson)}
                >
                  <EditIcon />
                </IconButton>
                <IconButton
                  aria-label={`Remove ${lesson.title}`}
                  onClick={() =>
                    setConfirmation({
                      title: 'Remove lesson?',
                      message: `"${lesson.title}" will be removed from this course.`,
                      confirmLabel: 'Remove lesson',
                      run: async () => {
                        await manageApi.removeLesson(course.id, lesson.id);
                        reload();
                      },
                    })
                  }
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            </ListItem>
          ))}
        </Section>

        <Section
          title="Quizzes"
          empty={course.quizzes.length === 0 ? 'No quizzes yet.' : null}
          action={
            <Button startIcon={<AddIcon />} onClick={() => setQuizInDialog(null)} data-testid="add-quiz">
              Add quiz
            </Button>
          }
        >
          {course.quizzes.map((quiz) => (
            <ListItem key={quiz.id} divider disableGutters sx={{ gap: 1 }}>
              <ListItemText
                primary={quiz.title}
                secondary={`Questions: ${quiz.questions.length} · pass mark ${quiz.passMark}%`}
              />
              <IconButton aria-label={`Edit ${quiz.title}`} onClick={() => setQuizInDialog(quiz)}>
                <EditIcon />
              </IconButton>
              <IconButton
                aria-label={`Remove ${quiz.title}`}
                onClick={() =>
                  setConfirmation({
                    title: 'Remove quiz?',
                    message: `"${quiz.title}" will be removed from this course.`,
                    confirmLabel: 'Remove quiz',
                    run: async () => {
                      await manageApi.removeQuiz(course.id, quiz.id);
                      reload();
                    },
                  })
                }
              >
                <DeleteIcon />
              </IconButton>
            </ListItem>
          ))}
        </Section>
      </Stack>

      {lessonInDialog !== undefined && (
        <LessonDialog
          courseId={course.id}
          lesson={lessonInDialog}
          onSaved={reload}
          onClose={() => setLessonInDialog(undefined)}
        />
      )}
      {quizInDialog !== undefined && (
        <QuizDialog
          courseId={course.id}
          quiz={quizInDialog}
          onSaved={reload}
          onClose={() => setQuizInDialog(undefined)}
        />
      )}
      <ConfirmDialog
        open={confirmation !== null}
        title={confirmation?.title ?? ''}
        message={confirmation?.message ?? ''}
        confirmLabel={confirmation?.confirmLabel ?? ''}
        destructive
        onConfirm={async () => confirmation?.run()}
        onClose={() => setConfirmation(null)}
      />
      <Snackbar
        open={actionError !== null}
        autoHideDuration={6000}
        onClose={() => setActionError(null)}
      >
        <Alert severity="error" onClose={() => setActionError(null)}>
          {actionError}
        </Alert>
      </Snackbar>
    </>
  );
}
