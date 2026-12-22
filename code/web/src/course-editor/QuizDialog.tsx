import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormEvent, useState } from 'react';
import { errorMessage, fieldErrors } from '../api/client';
import { manageApi } from '../api/manageApi';
import type { ManagedQuiz } from '../api/types';
import {
  MAX_OPTIONS,
  MAX_QUESTIONS,
  MIN_OPTIONS,
  newOption,
  newQuestion,
  QuestionForm,
  removeOption,
  toForm,
  toInput,
} from './quizForm';

interface Props {
  courseId: string;
  /** Null adds a new quiz. */
  quiz: ManagedQuiz | null;
  onSaved: () => void;
  onClose: () => void;
}

/** Mount only while open, so each use starts from the quiz's saved values. */
export function QuizDialog({ courseId, quiz, onSaved, onClose }: Props) {
  const [form, setForm] = useState(() => toForm(quiz));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const fields = fieldErrors(error);

  const changeQuestion = (key: number, change: (question: QuestionForm) => QuestionForm) =>
    setForm((current) => ({
      ...current,
      questions: current.questions.map((item) => (item.key === key ? change(item) : item)),
    }));

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (quiz) await manageApi.replaceQuiz(courseId, quiz.id, toInput(form));
      else await manageApi.createQuiz(courseId, toInput(form));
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
        <DialogTitle>{quiz ? 'Edit quiz' : 'Add quiz'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error !== null && <Alert severity="error">{errorMessage(error)}</Alert>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Quiz title"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                error={Boolean(fields.title)}
                helperText={fields.title}
                required
                autoFocus
              />
              <TextField
                label="Pass mark (%)"
                type="number"
                value={form.passMark}
                onChange={(event) => setForm({ ...form, passMark: event.target.value })}
                error={Boolean(fields.passMark)}
                helperText={fields.passMark}
                sx={{ maxWidth: { sm: 180 } }}
              />
            </Stack>
            {fields.questions && <FormHelperText error>{fields.questions}</FormHelperText>}

            {form.questions.map((question, index) => {
              const number = index + 1;
              const textError = fields[`questions.${index}.text`];
              const optionsError = fields[`questions.${index}.options`];
              return (
                <Card key={question.key}>
                  <CardContent>
                    <Stack spacing={1.5}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                        <TextField
                          label={`Question ${number}`}
                          value={question.text}
                          onChange={(event) =>
                            changeQuestion(question.key, (item) => ({
                              ...item,
                              text: event.target.value,
                            }))
                          }
                          error={Boolean(textError)}
                          helperText={textError}
                          required
                        />
                        <IconButton
                          aria-label={`Remove question ${number}`}
                          disabled={form.questions.length === 1}
                          onClick={() =>
                            setForm({
                              ...form,
                              questions: form.questions.filter((item) => item.key !== question.key),
                            })
                          }
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        Select the one correct answer.
                      </Typography>
                      {question.options.map((option, optionIndex) => {
                        const label = `option ${optionIndex + 1} of question ${number}`;
                        const optionError = fields[`questions.${index}.options.${optionIndex}.text`];
                        return (
                          <Box key={option.key} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Radio
                              checked={question.correctKey === option.key}
                              onChange={() =>
                                changeQuestion(question.key, (item) => ({
                                  ...item,
                                  correctKey: option.key,
                                }))
                              }
                              name={`correct-${question.key}`}
                              inputProps={{ 'aria-label': `Mark ${label} as correct` }}
                              color="success"
                            />
                            <TextField
                              size="small"
                              label={`Option ${optionIndex + 1}`}
                              value={option.text}
                              onChange={(event) =>
                                changeQuestion(question.key, (item) => ({
                                  ...item,
                                  options: item.options.map((other) =>
                                    other.key === option.key
                                      ? { ...other, text: event.target.value }
                                      : other,
                                  ),
                                }))
                              }
                              error={Boolean(optionError)}
                              helperText={optionError}
                              required
                            />
                            <IconButton
                              aria-label={`Remove ${label}`}
                              disabled={question.options.length <= MIN_OPTIONS}
                              onClick={() =>
                                changeQuestion(question.key, (item) =>
                                  removeOption(item, option.key),
                                )
                              }
                            >
                              <CloseIcon />
                            </IconButton>
                          </Box>
                        );
                      })}
                      {optionsError && <FormHelperText error>{optionsError}</FormHelperText>}
                      <Box>
                        <Button
                          size="small"
                          startIcon={<AddIcon />}
                          disabled={question.options.length >= MAX_OPTIONS}
                          onClick={() =>
                            changeQuestion(question.key, (item) => ({
                              ...item,
                              options: [...item.options, newOption()],
                            }))
                          }
                        >
                          Add option
                        </Button>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              );
            })}
            <Box>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                disabled={form.questions.length >= MAX_QUESTIONS}
                onClick={() => setForm({ ...form, questions: [...form.questions, newQuestion()] })}
              >
                Add question
              </Button>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={busy} data-testid="save-quiz">
            {busy ? 'Saving…' : 'Save quiz'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
