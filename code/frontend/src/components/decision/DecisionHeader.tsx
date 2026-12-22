import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteDecision, updateDecision } from '../../api/decisions';
import type { DecisionDetail } from '../../api/types';
import { useSave, type Mutate } from '../../hooks/useDecision';
import { reviewStateLabels, statusLabels } from '../../lib/format';
import { Alert } from '../ui/Alert';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { TextAreaField, TextField } from '../ui/Field';

type Props = { decision: DecisionDetail; mutate: Mutate };

function EditForm({ decision, mutate, onClose }: Props & { onClose: () => void }) {
  const [title, setTitle] = useState(decision.title);
  const [description, setDescription] = useState(decision.description ?? '');
  const save = useSave();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (await save.run(() => mutate(() => updateDecision(decision.id, { title, description })))) onClose();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {save.error && !save.fields.title && !save.fields.description && <Alert tone="error">{save.error}</Alert>}
      <TextField label="Title" value={title} error={save.fields.title} onChange={(e) => setTitle(e.target.value)} />
      <TextAreaField
        label="Description (optional)"
        value={description}
        error={save.fields.description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={save.saving}>
          Save changes
        </Button>
      </div>
    </form>
  );
}

export function DecisionHeader({ decision, mutate }: Props) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const removal = useSave();
  const close = () => setDialog(null);

  function handleDelete() {
    void removal.run(async () => {
      await deleteDecision(decision.id);
      navigate('/', { replace: true });
    });
  }

  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap gap-2">
          <Badge tone={decision.status === 'reviewed' ? 'success' : 'info'}>{statusLabels[decision.status]}</Badge>
          {decision.reviewState !== 'none' && (
            <Badge tone={decision.reviewState === 'overdue' ? 'danger' : 'warning'}>
              {reviewStateLabels[decision.reviewState]}
            </Badge>
          )}
        </div>
        <h1 className="break-words text-2xl font-bold">{decision.title}</h1>
        {decision.description && (
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-500">{decision.description}</p>
        )}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="secondary" size="sm" onClick={() => setDialog('edit')}>
          Edit
        </Button>
        <Button variant="danger" size="sm" onClick={() => setDialog('delete')}>
          Delete
        </Button>
      </div>

      <Dialog open={dialog === 'edit'} title="Edit decision" onClose={close}>
        <EditForm decision={decision} mutate={mutate} onClose={close} />
      </Dialog>
      <Dialog open={dialog === 'delete'} title="Delete this decision?" onClose={close}>
        <p className="mb-4 text-sm text-slate-600">
          Its options, scores, final decision and review will be removed. This cannot be undone.
        </p>
        {removal.error && (
          <div className="mb-4">
            <Alert tone="error">{removal.error}</Alert>
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" loading={removal.saving} onClick={handleDelete}>
            Delete decision
          </Button>
        </div>
      </Dialog>
    </header>
  );
}
