import { useState } from 'react';
import { api } from '../api/client.js';
import { REQUEST_KEYS, useApiMutation, useTechnicians } from '../hooks/useApi.js';
import { toIsoFromLocal } from '../lib/format.js';
import { Button, ErrorBanner, Field, Modal, useToast } from './ui.jsx';

export function AssignModal({ request, onClose }) {
  const { data: techs = [], isLoading } = useTechnicians();
  const [technicianId, setTechnicianId] = useState(request.technicianId || '');
  const toast = useToast();
  const m = useApiMutation((body) => api.post(`/service-requests/${request.id}/assign`, body), REQUEST_KEYS);

  const submit = () =>
    m.mutate(
      { technicianId: Number(technicianId) },
      { onSuccess: () => { toast('Technician assigned'); onClose(); } },
    );

  return (
    <Modal
      title="Assign technician"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={m.isPending} disabled={!technicianId}>Assign</Button>
        </>
      }
    >
      <ErrorBanner error={m.error} />
      <Field label="Technician" error={m.error?.fieldErrors?.technicianId}>
        <select className="input" value={technicianId} onChange={(e) => setTechnicianId(e.target.value)} disabled={isLoading}>
          <option value="">Select a technician</option>
          {techs.map((t) => (
            <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
          ))}
        </select>
      </Field>
      {!isLoading && techs.length === 0 && <p className="text-sm text-slate-500">No technicians exist yet. Create one in Users.</p>}
    </Modal>
  );
}

export function ScheduleModal({ request, onClose }) {
  const [when, setWhen] = useState('');
  const [clientError, setClientError] = useState('');
  const toast = useToast();
  const m = useApiMutation((body) => api.post(`/service-requests/${request.id}/schedule`, body), REQUEST_KEYS);

  const submit = () => {
    if (!when || new Date(when) <= new Date()) {
      setClientError('Repair date must be in the future');
      return;
    }
    setClientError('');
    m.mutate({ scheduledAt: toIsoFromLocal(when) }, { onSuccess: () => { toast('Repair scheduled'); onClose(); } });
  };

  return (
    <Modal
      title={request.status === 'SCHEDULED' ? 'Reschedule repair' : 'Schedule repair'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} loading={m.isPending}>Save schedule</Button>
        </>
      }
    >
      <ErrorBanner error={m.error && !m.error.fieldErrors?.scheduledAt ? m.error : null} />
      <Field label="Date and time" error={clientError || m.error?.fieldErrors?.scheduledAt}>
        <input type="datetime-local" className={`input ${clientError ? 'input-error' : ''}`} value={when} onChange={(e) => setWhen(e.target.value)} />
      </Field>
    </Modal>
  );
}

export function CompleteModal({ request, onClose }) {
  const [summary, setSummary] = useState('');
  const toast = useToast();
  const m = useApiMutation((body) => api.post(`/service-requests/${request.id}/complete`, body), REQUEST_KEYS);

  return (
    <Modal
      title="Complete repair"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            loading={m.isPending}
            onClick={() => m.mutate({ completionSummary: summary }, { onSuccess: () => { toast('Request completed'); onClose(); } })}
          >
            Mark complete
          </Button>
        </>
      }
    >
      <ErrorBanner error={m.error} />
      <p className="text-sm text-slate-500">Parts and notes are locked once a request is completed.</p>
      <Field label="Completion summary (optional)">
        <textarea className="input" rows={4} maxLength={2000} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </Field>
    </Modal>
  );
}
