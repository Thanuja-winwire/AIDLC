import { useState } from 'react';
import { CalendarPlus, CheckCircle2, Play, UserPlus, XCircle } from 'lucide-react';
import { api } from '../api/client.js';
import { REQUEST_KEYS, useApiMutation } from '../hooks/useApi.js';
import { Button, useToast } from './ui.jsx';
import { AssignModal, CompleteModal, ScheduleModal } from './RequestModals.jsx';

/** Shows only actions valid for the user's role and the request's current status. */
export default function RequestActions({ request, user }) {
  const [modal, setModal] = useState(null);
  const toast = useToast();
  const id = request.id;
  const s = request.status;
  const run = useApiMutation((path) => api.post(`/service-requests/${id}/${path}`), REQUEST_KEYS);

  const act = (path, msg) =>
    run.mutate(path, {
      onSuccess: () => toast(msg),
      onError: (e) => toast(e.message, 'error'),
    });

  const isAdmin = user.role === 'ADMIN';
  const isTech = user.role === 'TECHNICIAN';
  const isCustomer = user.role === 'CUSTOMER';
  const cancellable = ['SUBMITTED', 'ASSIGNED', 'SCHEDULED'].includes(s);
  const buttons = [];

  if (isAdmin && ['SUBMITTED', 'ASSIGNED', 'SCHEDULED'].includes(s)) {
    buttons.push(
      <Button key="assign" variant="secondary" onClick={() => setModal('assign')}>
        <UserPlus size={16} /> {request.technicianId ? 'Reassign' : 'Assign technician'}
      </Button>,
    );
  }
  if (isAdmin && ['ASSIGNED', 'SCHEDULED'].includes(s)) {
    buttons.push(
      <Button key="schedule" variant="secondary" onClick={() => setModal('schedule')}>
        <CalendarPlus size={16} /> {s === 'SCHEDULED' ? 'Reschedule' : 'Schedule repair'}
      </Button>,
    );
  }
  if (isTech && s === 'SCHEDULED') {
    buttons.push(
      <Button key="start" loading={run.isPending} onClick={() => act('start', 'Work started')}>
        <Play size={16} /> Start work
      </Button>,
    );
  }
  if ((isTech || isAdmin) && s === 'IN_PROGRESS') {
    buttons.push(
      <Button key="complete" onClick={() => setModal('complete')}>
        <CheckCircle2 size={16} /> Complete
      </Button>,
    );
  }
  if ((isCustomer || isAdmin) && cancellable) {
    buttons.push(
      <Button
        key="cancel"
        variant="danger"
        loading={run.isPending}
        onClick={() => window.confirm('Cancel this service request?') && act('cancel', 'Request cancelled')}
      >
        <XCircle size={16} /> Cancel request
      </Button>,
    );
  }

  if (buttons.length === 0) return null;
  return (
    <>
      <div className="flex flex-wrap gap-2">{buttons}</div>
      {modal === 'assign' && <AssignModal request={request} onClose={() => setModal(null)} />}
      {modal === 'schedule' && <ScheduleModal request={request} onClose={() => setModal(null)} />}
      {modal === 'complete' && <CompleteModal request={request} onClose={() => setModal(null)} />}
    </>
  );
}
