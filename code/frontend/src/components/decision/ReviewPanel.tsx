import { useState, type FormEvent } from 'react';
import { recordReview } from '../../api/decisions';
import type { DecisionDetail } from '../../api/types';
import { useSave, type Mutate } from '../../hooks/useDecision';
import { formatTimestamp } from '../../lib/format';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { SelectField, TextAreaField } from '../ui/Field';

export function ReviewPanel({ decision, mutate }: { decision: DecisionDetail; mutate: Mutate }) {
  const [outcome, setOutcome] = useState('');
  const [rating, setRating] = useState('');
  const [lessons, setLessons] = useState('');
  const save = useSave();
  const { review } = decision;

  if (review) {
    return (
      <Card className="border-emerald-200">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Reviewed on {formatTimestamp(review.reviewedAt)}
        </p>
        <p className="mt-2 text-sm font-semibold text-slate-900">Success rating: {review.successRating} out of 5</p>
        <h3 className="mt-3 text-sm font-semibold">What happened</h3>
        <p className="whitespace-pre-wrap break-words text-sm">{review.outcome}</p>
        <h3 className="mt-3 text-sm font-semibold">Lessons learned</h3>
        <p className="whitespace-pre-wrap break-words text-sm">{review.lessons ?? 'None recorded.'}</p>
      </Card>
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // An unchosen rating is sent as 0, which the server rejects with a clear message.
    void save.run(() =>
      mutate(() => recordReview(decision.id, { outcome, successRating: Number(rating), lessons })),
    );
  }

  const { fields } = save;

  return (
    <Card>
      <h2 className="text-base font-semibold">Record the outcome</h2>
      <p className="mb-4 text-sm text-slate-500">A review cannot be edited, and the decision cannot be reopened after it.</p>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {save.error && !fields.outcome && !fields.successRating && !fields.lessons && <Alert tone="error">{save.error}</Alert>}
        <TextAreaField label="What happened?" value={outcome} error={fields.outcome} onChange={(e) => setOutcome(e.target.value)} />
        <SelectField label="Success rating" value={rating} error={fields.successRating} onChange={(e) => setRating(e.target.value)}>
          <option value="">Choose 1 to 5</option>
          <option value="1">1 – Went badly</option>
          <option value="2">2</option>
          <option value="3">3 – Mixed</option>
          <option value="4">4</option>
          <option value="5">5 – Went very well</option>
        </SelectField>
        <TextAreaField label="Lessons learned (optional)" value={lessons} error={fields.lessons} onChange={(e) => setLessons(e.target.value)} />
        <Button type="submit" loading={save.saving}>
          Save review
        </Button>
      </form>
    </Card>
  );
}
