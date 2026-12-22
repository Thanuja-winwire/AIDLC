import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { FormEvent, useState } from 'react';
import { errorMessage, fieldErrors } from '../api/client';
import { manageApi } from '../api/manageApi';
import type { Lesson } from '../api/types';

interface Props {
  courseId: string;
  /** Null adds a new lesson. */
  lesson: Lesson | null;
  onSaved: () => void;
  onClose: () => void;
}

/** Mount only while open, so each use starts from the lesson's saved values. */
export function LessonDialog({ courseId, lesson, onSaved, onClose }: Props) {
  const [title, setTitle] = useState(lesson?.title ?? '');
  const [content, setContent] = useState(lesson?.content ?? '');
  const [videoUrl, setVideoUrl] = useState(lesson?.videoUrl ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const fields = fieldErrors(error);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const input = { title, content, videoUrl: videoUrl.trim() || null };
    try {
      if (lesson) await manageApi.updateLesson(courseId, lesson.id, input);
      else await manageApi.addLesson(courseId, input);
      onSaved();
      onClose();
    } catch (reason) {
      setError(reason);
      setBusy(false);
    }
  }

  return (
    <Dialog open onClose={busy ? undefined : onClose} maxWidth="md" fullWidth>
      <form onSubmit={save} noValidate>
        <DialogTitle>{lesson ? 'Edit lesson' : 'Add lesson'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error !== null && <Alert severity="error">{errorMessage(error)}</Alert>}
            <TextField
              label="Lesson title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              error={Boolean(fields.title)}
              helperText={fields.title}
              required
              autoFocus
            />
            <TextField
              label="Content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              error={Boolean(fields.content)}
              helperText={fields.content}
              multiline
              minRows={8}
              required
            />
            <TextField
              label="Video link (optional)"
              type="url"
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              error={Boolean(fields.videoUrl)}
              helperText={fields.videoUrl ?? 'An http or https address'}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={busy} data-testid="save-lesson">
            {busy ? 'Saving…' : 'Save lesson'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
