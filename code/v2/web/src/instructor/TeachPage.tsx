import AddIcon from '@mui/icons-material/Add';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEvent, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { errorMessage, fieldErrors } from '../api/client';
import { manageApi } from '../api/manageApi';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

function NewCourseDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const fields = fieldErrors(error);

  async function create(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { course } = await manageApi.create({ title, description });
      navigate(`/teach/courses/${course.id}`);
    } catch (reason) {
      setError(reason);
      setBusy(false);
    }
  }

  return (
    <Dialog open onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
      <form onSubmit={create} noValidate>
        <DialogTitle>New course</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error !== null && <Alert severity="error">{errorMessage(error)}</Alert>}
            <TextField
              label="Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              error={Boolean(fields.title)}
              helperText={fields.title}
              required
              autoFocus
            />
            <TextField
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              error={Boolean(fields.description)}
              helperText={fields.description}
              multiline
              minRows={3}
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={busy} data-testid="create-course">
            {busy ? 'Creating…' : 'Create course'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export function TeachPage() {
  const { data, error, loading, reload } = useAsync(() => manageApi.list());
  const [creating, setCreating] = useState(false);

  const newButton = (
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      onClick={() => setCreating(true)}
      data-testid="new-course"
    >
      New course
    </Button>
  );

  return (
    <>
      <PageHeader
        title="My courses"
        subtitle="Build your courses and follow your learners."
        actions={newButton}
      />
      {loading ? (
        <LoadingState />
      ) : !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Create your first course to get started."
          icon={<LibraryBooksIcon />}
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
            <Card key={course.id} sx={{ display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Chip
                  size="small"
                  label={course.published ? 'Published' : 'Draft'}
                  color={course.published ? 'success' : 'default'}
                  sx={{ mb: 1 }}
                />
                <Typography variant="h6" component="h2">
                  {course.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Lessons: {course.lessonCount} · Quizzes: {course.quizCount}
                </Typography>
              </CardContent>
              <CardActions sx={{ px: 2, pb: 2 }}>
                <Button
                  component={RouterLink}
                  to={`/teach/courses/${course.id}`}
                  variant="outlined"
                >
                  Edit course
                </Button>
                <Button component={RouterLink} to={`/teach/courses/${course.id}/progress`}>
                  Progress
                </Button>
              </CardActions>
            </Card>
          ))}
        </Box>
      )}
      {creating && <NewCourseDialog onClose={() => setCreating(false)} />}
    </>
  );
}
