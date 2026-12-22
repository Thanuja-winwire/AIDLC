import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createDecision } from '../api/decisions';
import type { DecisionSummary, Status } from '../api/types';
import { Alert } from '../components/ui/Alert';
import { Badge, type BadgeTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { EmptyState } from '../components/ui/EmptyState';
import { TextAreaField, TextField } from '../components/ui/Field';
import { Skeleton } from '../components/ui/Skeleton';
import { useSave } from '../hooks/useDecision';
import { useDecisions } from '../hooks/useDecisions';
import { formatDate, reviewStateLabels, statusLabels } from '../lib/format';

const statusTones: Record<Status, BadgeTone> = { open: 'info', decided: 'neutral', reviewed: 'success' };

function DecisionRow({ decision }: { decision: DecisionSummary }) {
  const { reviewState } = decision;
  const highlight =
    reviewState === 'overdue'
      ? 'border-l-4 border-l-rose-500'
      : reviewState === 'due'
        ? 'border-l-4 border-l-amber-500'
        : '';

  return (
    <li>
      <Link
        to={`/decisions/${decision.id}`}
        className={`flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600 sm:flex-row sm:items-center sm:justify-between ${highlight}`}
      >
        <div className="min-w-0">
          <p className="break-words font-semibold text-slate-900">{decision.title}</p>
          {decision.status === 'decided' && decision.reviewDate && (
            <p className="text-xs text-slate-500">Review on {formatDate(decision.reviewDate)}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {reviewState !== 'none' && (
            <Badge tone={reviewState === 'overdue' ? 'danger' : 'warning'}>{reviewStateLabels[reviewState]}</Badge>
          )}
          <Badge tone={statusTones[decision.status]}>{statusLabels[decision.status]}</Badge>
        </div>
      </Link>
    </li>
  );
}

function NewDecisionForm({ onCancel }: { onCancel: () => void }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const save = useSave();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void save.run(async () => {
      const created = await createDecision({ title, description });
      navigate(`/decisions/${created.id}`);
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {save.error && !save.fields.title && !save.fields.description && <Alert tone="error">{save.error}</Alert>}
      <TextField
        label="Title"
        placeholder="Which job offer should I accept?"
        value={title}
        error={save.fields.title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <TextAreaField
        label="Description (optional)"
        value={description}
        error={save.fields.description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={save.saving}>
          Create decision
        </Button>
      </div>
    </form>
  );
}

export function DecisionListPage() {
  const { decisions, loading, error, reload } = useDecisions();
  const [creating, setCreating] = useState(false);
  const dueCount = decisions?.filter((decision) => decision.reviewState !== 'none').length ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Your decisions</h1>
          <p className="text-sm text-slate-500">Record, compare, decide and look back.</p>
        </div>
        <Button onClick={() => setCreating(true)}>New decision</Button>
      </div>

      {dueCount > 0 && (
        <Alert tone="warning">
          {dueCount === 1 ? '1 decision is ready for review.' : `${dueCount} decisions are ready for review.`}
        </Alert>
      )}

      {error && (
        <Alert tone="error" title="Could not load your decisions">
          <p>{error}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={reload}>
            Try again
          </Button>
        </Alert>
      )}
      {loading && <Skeleton label="Loading your decisions" />}
      {decisions?.length === 0 && (
        <EmptyState
          title="No decisions yet"
          description="Create your first decision, then add the options you are weighing up."
          action={<Button onClick={() => setCreating(true)}>Create your first decision</Button>}
        />
      )}
      {decisions && decisions.length > 0 && (
        <ul className="space-y-3">
          {decisions.map((decision) => (
            <DecisionRow key={decision.id} decision={decision} />
          ))}
        </ul>
      )}

      <Dialog open={creating} title="New decision" onClose={() => setCreating(false)}>
        <NewDecisionForm onCancel={() => setCreating(false)} />
      </Dialog>
    </div>
  );
}
