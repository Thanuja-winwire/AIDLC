import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import UnpublishedIcon from '@mui/icons-material/Unpublished';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { manageApi } from '../api/manageApi';
import type { ManagedCourseSummary } from '../api/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';
import { useAsync } from '../hooks/useAsync';

interface Pending {
  action: 'unpublish' | 'remove';
  course: ManagedCourseSummary;
}

export function AdminCoursesPage() {
  const { data, error, loading, reload } = useAsync(() => manageApi.list());
  const [pending, setPending] = useState<Pending | null>(null);
  const removing = pending?.action === 'remove';
  const title = pending?.course.title ?? '';

  return (
    <>
      <PageHeader title="Courses" subtitle="Edit, unpublish or remove any course." />
      {loading ? (
        <LoadingState />
      ) : !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Courses created by instructors will appear here."
          icon={<LibraryBooksIcon />}
        />
      ) : (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Instructor</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Lessons</TableCell>
                  <TableCell align="right">Quizzes</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.courses.map((course) => (
                  <TableRow key={course.id} hover data-testid="admin-course-row">
                    <TableCell>{course.title}</TableCell>
                    <TableCell>{course.instructorName}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={course.published ? 'Published' : 'Draft'}
                        color={course.published ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell align="right">{course.lessonCount}</TableCell>
                    <TableCell align="right">{course.quizCount}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="Edit">
                        <IconButton
                          component={RouterLink}
                          to={`/admin/courses/${course.id}`}
                          aria-label={`Edit ${course.title}`}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Unpublish">
                        <span>
                          <IconButton
                            aria-label={`Unpublish ${course.title}`}
                            disabled={!course.published}
                            onClick={() => setPending({ action: 'unpublish', course })}
                          >
                            <UnpublishedIcon />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Remove">
                        <IconButton
                          aria-label={`Remove ${course.title}`}
                          color="error"
                          onClick={() => setPending({ action: 'remove', course })}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}
      <ConfirmDialog
        open={pending !== null}
        title={removing ? 'Remove course?' : 'Unpublish course?'}
        message={
          removing
            ? `"${title}" will disappear for everyone. Progress records and certificates are kept.`
            : `"${title}" will leave the catalog. Enrolled learners can continue.`
        }
        confirmLabel={removing ? 'Remove course' : 'Unpublish'}
        destructive={removing}
        onConfirm={async () => {
          if (!pending) return;
          if (pending.action === 'remove') await manageApi.remove(pending.course.id);
          else await manageApi.unpublish(pending.course.id);
          reload();
        }}
        onClose={() => setPending(null)}
      />
    </>
  );
}
