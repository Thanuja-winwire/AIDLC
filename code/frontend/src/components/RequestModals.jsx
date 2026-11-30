import { useEffect, useState } from 'react';
import { Button, ErrorBanner, Field, Modal, Select, Textarea, Input } from './ui';
import { isFutureLocalInput, localInputToIso } from '../lib/format';
import { useTechnicians } from '../hooks/useApi';

export function AssignTechnicianModal({ open, onClose, onSubmit, loading, error, currentId }) {
  const { data: technicians, isLoading } = useTechnicians(open);
  const [technicianId, setTechnicianId] = useState('');

  useEffect(() => {
    if (open) setTechnicianId(currentId ? String(currentId) : '');
  }, [open, currentId]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Assign technician"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} disabled={!technicianId} onClick={() => onSubmit({ technicianId: Number(technicianId) })}>
            Assign
          </Button>
        </>
      }
    >
      <ErrorBanner error={error} />
      <Field label="Technician" htmlFor="technician">
        <Select id="technician" value={technicianId} onChange={(e) => setTechnicianId(e.target.value)} disabled={isLoading}>
          <option value="">{isLoading ? 'Loading technicians…' : 'Select a technician'}</option>
          {(technicians || []).map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.email})
            </option>
          ))}
        </Select>
      </Field>
      {technicians && technicians.length === 0 && (
        <p className="text-sm text-amber-700">No technicians exist yet. Create one from the Users page first.</p>
      )}
    </Modal>
  );
}

export function ScheduleModal({ open, onClose, onSubmit, loading, error }) {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setValue('');
      setTouched(false);
    }
  }, [open]);

  const invalid = touched && !isFutureLocalInput(value);

  const submit = () => {
    setTouched(true);
    if (isFutureLocalInput(value)) onSubmit({ scheduledAt: localInputToIso(value) });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Schedule repair"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={submit}>
            Save schedule
          </Button>
        </>
      }
    >
      <ErrorBanner error={error} />
      <Field label="Date and time" htmlFor="scheduledAt" error={invalid ? 'Choose a date and time in the future' : undefined}>
        <Input id="scheduledAt" type="datetime-local" value={value} invalid={invalid} onChange={(e) => setValue(e.target.value)} />
      </Field>
    </Modal>
  );
}

export function CompleteModal({ open, onClose, onSubmit, loading, error }) {
  const [summary, setSummary] = useState('');

  useEffect(() => {
    if (open) setSummary('');
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Complete service request"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={() => onSubmit({ completionSummary: summary.trim() || null })}>
            Mark completed
          </Button>
        </>
      }
    >
      <ErrorBanner error={error} />
      <p className="text-sm text-slate-500">Once completed, parts and notes are locked.</p>
      <Field label="Completion summary (optional)" htmlFor="summary">
        <Textarea id="summary" value={summary} maxLength={2000} onChange={(e) => setSummary(e.target.value)} placeholder="What was done?" />
      </Field>
    </Modal>
  );
}
