import GroupIcon from '@mui/icons-material/Group';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useParams } from 'react-router-dom';
import { manageApi } from '../api/manageApi';
import type { Progress } from '../api/types';
import { PageHeader } from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

function StatusChip({ progress }: { progress: Progress }) {
  if (progress.completed) return <Chip size="small" color="success" label="Completed" />;
  const started = progress.completedLessons > 0 || progress.passedQuizzes > 0;
  return started ? (
    <Chip size="small" color="info" label="In progress" />
  ) : (
    <Chip size="small" label="Not started" />
  );
}

export function ProgressPage() {
  const { courseId = '' } = useParams();
  const { data, error, loading, reload } = useAsync(
    () => manageApi.progress(courseId),
    [courseId],
  );
  const back = { to: '/teach', label: 'Back to my courses' };

  return (
    <>
      <PageHeader title="Learner progress" subtitle={data?.courseTitle} back={back} />
      {loading ? (
        <LoadingState />
      ) : !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.learners.length === 0 ? (
        <EmptyState
          title="No learners enrolled"
          description="Learners will appear here once they enroll."
          icon={<GroupIcon />}
        />
      ) : (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Learner</TableCell>
                  <TableCell sx={{ minWidth: 200 }}>Lessons</TableCell>
                  <TableCell sx={{ minWidth: 220 }}>Quizzes (best score)</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.learners.map((learner) => (
                  <TableRow key={learner.learnerId} hover data-testid="progress-row">
                    <TableCell>
                      <Typography variant="subtitle2">{learner.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {learner.email}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <ProgressBar
                        value={learner.progress.percent}
                        label={`${learner.progress.completedLessons} of ${learner.progress.totalLessons}`}
                      />
                    </TableCell>
                    <TableCell>
                      {learner.quizzes.length === 0 ? (
                        <Box component="span" sx={{ color: 'text.secondary' }}>
                          No quizzes
                        </Box>
                      ) : (
                        <Stack spacing={0.5} alignItems="flex-start">
                          {learner.quizzes.map((quiz) => (
                            <Chip
                              key={quiz.quizId}
                              size="small"
                              variant="outlined"
                              color={
                                quiz.passed
                                  ? 'success'
                                  : quiz.bestScore === null
                                    ? 'default'
                                    : 'warning'
                              }
                              label={
                                quiz.bestScore === null
                                  ? `${quiz.title}: not taken`
                                  : `${quiz.title}: ${quiz.bestScore}% · ${quiz.passed ? 'passed' : 'not passed'}`
                              }
                            />
                          ))}
                        </Stack>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusChip progress={learner.progress} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}
    </>
  );
}
