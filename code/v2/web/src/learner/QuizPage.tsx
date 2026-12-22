import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { FormEvent, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { certificatesApi } from '../api/certificatesApi';
import { ApiError, errorMessage } from '../api/client';
import { learnApi } from '../api/learnApi';
import type { AttemptResponse } from '../api/types';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

export function QuizPage() {
  const { courseId = '', quizId = '' } = useParams();
  const { data, error, loading, reload } = useAsync(
    () => learnApi.quiz(courseId, quizId),
    [courseId, quizId],
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [outcome, setOutcome] = useState<AttemptResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<unknown>(null);
  const back = { to: `/courses/${courseId}/learn`, label: 'Back to course' };

  if (loading) return <LoadingState />;
  if (!data) {
    return (
      <>
        <PageHeader title="Quiz" back={back} />
        <ErrorState error={error} onRetry={reload} />
      </>
    );
  }
  const { quiz } = data;
  const answered = quiz.questions.filter((question) => answers[question.id]).length;
  const quizChanged = submitError instanceof ApiError && submitError.code === 'QUIZ_CHANGED';

  function startAgain() {
    setAnswers({});
    setOutcome(null);
    setSubmitError(null);
    // Picks up any edit the instructor has made since the quiz was loaded.
    reload();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      setOutcome(
        await learnApi.submitAttempt(
          courseId,
          quizId,
          quiz.questions.map((question) => ({
            questionId: question.id,
            optionId: answers[question.id],
          })),
        ),
      );
    } catch (reason) {
      setSubmitError(reason);
    } finally {
      setSubmitting(false);
    }
  }

  if (outcome) {
    const { result, certificate } = outcome;
    return (
      <>
        <PageHeader title={quiz.title} back={back} />
        <Card data-testid="quiz-result" sx={{ textAlign: 'center' }}>
          <CardContent sx={{ py: 5 }}>
            {result.passed ? (
              <CheckCircleIcon color="success" sx={{ fontSize: 56 }} />
            ) : (
              <CancelIcon color="error" sx={{ fontSize: 56 }} />
            )}
            <Typography variant="h4" component="h2">
              {result.scorePercent}%
            </Typography>
            <Typography variant="h6" component="p">
              {result.passed ? 'Passed' : 'Not passed'}
            </Typography>
            <Typography color="text.secondary">Pass mark {quiz.passMark}%</Typography>
            {!result.passed && result.hasPassed && (
              <Alert severity="info" sx={{ mt: 2, textAlign: 'left' }}>
                You passed this quiz earlier, and that pass still counts.
              </Alert>
            )}
            {certificate && (
              <Alert
                severity="success"
                sx={{ mt: 2, textAlign: 'left' }}
                action={
                  <Button
                    color="inherit"
                    size="small"
                    href={certificatesApi.pdfUrl(certificate.id)}
                  >
                    Download certificate
                  </Button>
                }
              >
                You have completed this course.
              </Alert>
            )}
            <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 3 }}>
              <Button variant="outlined" onClick={startAgain}>
                Retake quiz
              </Button>
              <Button component={RouterLink} to={back.to} variant="contained">
                Continue course
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={quiz.title}
        subtitle={`Answer every question. Pass mark ${quiz.passMark}%.`}
        back={back}
      />
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          {quiz.questions.map((question, index) => (
            <Card key={question.id}>
              <CardContent>
                <FormControl disabled={submitting} fullWidth>
                  <FormLabel id={`question-${question.id}`} sx={{ color: 'text.primary', mb: 1 }}>
                    {index + 1}. {question.text}
                  </FormLabel>
                  <RadioGroup
                    aria-labelledby={`question-${question.id}`}
                    name={question.id}
                    value={answers[question.id] ?? ''}
                    onChange={(event) =>
                      setAnswers((current) => ({ ...current, [question.id]: event.target.value }))
                    }
                  >
                    {question.options.map((option) => (
                      <FormControlLabel
                        key={option.id}
                        value={option.id}
                        control={<Radio />}
                        label={option.text}
                      />
                    ))}
                  </RadioGroup>
                </FormControl>
              </CardContent>
            </Card>
          ))}
          {submitError !== null && (
            <Alert
              severity={quizChanged ? 'warning' : 'error'}
              action={
                quizChanged && (
                  <Button color="inherit" size="small" onClick={startAgain}>
                    Reload quiz
                  </Button>
                )
              }
            >
              {errorMessage(submitError)}
            </Alert>
          )}
          <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
            <Typography variant="body2" color="text.secondary">
              {answered} of {quiz.questions.length} answered
            </Typography>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting || answered < quiz.questions.length}
              data-testid="submit-quiz"
            >
              {submitting ? 'Submitting…' : 'Submit answers'}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </>
  );
}
