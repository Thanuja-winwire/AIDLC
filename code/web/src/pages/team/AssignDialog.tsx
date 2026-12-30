import { useState, type FormEvent } from 'react';
import { errorMessage } from '../../api/client';
import { catalogApi, teamApi } from '../../api/endpoints';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { SelectField } from '../../ui/Field';
import { Alert, Loading, useLoad } from '../../ui/States';

interface AssignDialogProps {
  employeeId: number;
  employeeName: string;
  onClose: () => void;
  onAssigned: (programTitle: string) => void;
}

export function AssignDialog({ employeeId, employeeName, onClose, onAssigned }: AssignDialogProps) {
  const { data, error: loadError, loading } = useLoad(catalogApi.programs);
  const [programId, setProgramId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!programId) {
      setError('Choose a program to assign.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const created = await teamApi.assign(employeeId, Number(programId));
      onAssigned(created.program.title);
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  return (
    <Dialog title={`Assign training to ${employeeName}`} onClose={onClose}>
      {loading && <Loading />}
      {loadError && <Alert>{loadError}</Alert>}
      {data && (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <SelectField label="Program" value={programId} onChange={(e) => setProgramId(e.target.value)}>
            <option value="">Choose a program…</option>
            {data.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </SelectField>
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" busy={busy}>
              Assign
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
