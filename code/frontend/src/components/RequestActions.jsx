import { useState } from 'react';
import { CalendarClock, CheckCircle2, Play, UserPlus, XCircle } from 'lucide-react';
import { Button, ConfirmDialog, useToast } from './ui';
import { AssignTechnicianModal, CompleteModal, ScheduleModal } from './RequestModals';
import { useRequestAction } from '../hooks/useApi';
import { isFinalStatus } from '../lib/format';

/** Shows only the actions valid for this role and status. The server remains the authority. */
export default function RequestActions({ request, user }) {
  const toast = useToast();
  const action = useRequestAction();
  const [modal, setModal] = useState(null);

  if (isFinalStatus(request.status)) return null;

  const { status } = request;
  const isAdmin = user.role === 'ADMIN';
  const isTech = user.role === 'TECHNICIAN';
  const isCustomer = user.role === 'CUSTOMER';

  const run = (name, body, message) => {
    action.mutate(
      { id: request.id, action: name, body },
      {
        onSuccess: () => {
          setModal(null);
          toast.success(message);
        },
        onError: (e) => {
          if (modal === null) toast.error(e.message);
        },
      },
    );
  };

  const close = () => {
    setModal(null);
    action.reset();
  };

  const canAssign = isAdmin && status !== 'IN_PROGRESS';
  const canSchedule = isAdmin && Boolean(request.technicianId) && (status === 'ASSIGNED' || status === 'SCHEDULED');
  const canStart = isTech && status === 'SCHEDULED';
  const canComplete = (isTech || isAdmin) && status === 'IN_PROGRESS';
  const canCancel = (isCustomer || isAdmin) && status !== 'IN_PROGRESS';

  if (!canAssign && !canSchedule && !canStart && !canComplete && !canCancel) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {canAssign && (
        <Button icon={UserPlus} variant={status === 'SUBMITTED' ? 'primary' : 'secondary'} onClick={() => setModal('assign')}>
          {request.technicianId ? 'Reassign' : 'Assign technician'}
        </Button>
      )}
      {canSchedule && (
        <Button icon={CalendarClock} variant={status === 'ASSIGNED' ? 'primary' : 'secondary'} onClick={() => setModal('schedule')}>
          {status === 'SCHEDULED' ? 'Reschedule' : 'Schedule repair'}
        </Button>
      )}
      {canStart && (
        <Button icon={Play} loading={action.isPending} onClick={() => run('start', undefined, 'Repair started')}>
          Start repair
        </Button>
      )}
      {canComplete && (
        <Button icon={CheckCircle2} onClick={() => setModal('complete')}>
          Complete
        </Button>
      )}
      {canCancel && (
        <Button icon={XCircle} variant="danger" onClick={() => setModal('cancel')}>
          Cancel request
        </Button>
      )}

      <AssignTechnicianModal
        open={modal === 'assign'}
        onClose={close}
        loading={action.isPending}
        error={modal === 'assign' ? action.error : null}
        currentId={request.technicianId}
        onSubmit={(body) => run('assign', body, 'Technician assigned')}
      />
      <ScheduleModal
        open={modal === 'schedule'}
        onClose={close}
        loading={action.isPending}
        error={modal === 'schedule' ? action.error : null}
        onSubmit={(body) => run('schedule', body, 'Repair scheduled')}
      />
      <CompleteModal
        open={modal === 'complete'}
        onClose={close}
        loading={action.isPending}
        error={modal === 'complete' ? action.error : null}
        onSubmit={(body) => run('complete', body, 'Request completed')}
      />
      <ConfirmDialog
        open={modal === 'cancel'}
        onClose={close}
        loading={action.isPending}
        title="Cancel this request?"
        message="The request will be closed and can no longer be changed."
        confirmLabel="Cancel request"
        onConfirm={() => run('cancel', undefined, 'Request cancelled')}
      />
    </div>
  );
}
