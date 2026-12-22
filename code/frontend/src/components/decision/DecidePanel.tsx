import { useState, type FormEvent } from 'react';
import { reopenDecision, saveFinalDecision } from '../../api/decisions';
import type { DecisionDetail, FinalRecord } from '../../api/types';
import { useSave, type Mutate } from '../../hooks/useDecision';
import { formatDate, formatTimestamp, todayString } from '../../lib/format';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { TextAreaField, TextField } from '../ui/Field';
import { ComparisonView } from './ComparisonView';
import { ReviewPanel } from './ReviewPanel';

type Props = { decision: DecisionDetail; mutate: Mutate };

function DecideForm({ decision, mutate }: Props) {
  const [optionId, setOptionId] = useState('');
  const [rationale, setRationale] = useState('');
  const [reviewDate, setReviewDate] = useState('');
  const [missing, setMissing] = useState<{ optionId?: string; reviewDate?: string }>({});
  const save = useSave();

  if (decision.options.length === 0) {
    return <EmptyState title="Add an option first" description="You need at least one option before you can decide." />;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const problems = {
      optionId: optionId ? undefined : 'Choose an option',
      reviewDate: reviewDate ? undefined : 'Choose a review date',
    };
    setMissing(problems);
    if (problems.optionId || problems.reviewDate) return;
    void save.run(() => mutate(() => saveFinalDecision(decision.id, { optionId, rationale, reviewDate })));
  }

  const optionError = missing.optionId ?? save.fields.optionId;

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {save.error && !save.fields.reviewDate && !save.fields.optionId && <Alert tone="error">{save.error}</Alert>}
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-800">Your choice</legend>
          <div className="space-y-2">
            {decision.options.map((option) => (
              <label
                key={option.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition hover:border-brand-500 ${
                  optionId === option.id ? 'border-brand-600 bg-brand-50' : 'border-slate-200'
                }`}
              >
                <input type="radio" name="choice" checked={optionId === option.id} onChange={() => setOptionId(option.id)} />
                <span className="min-w-0 flex-1 break-words font-medium text-slate-900">{option.name}</span>
                <span className="text-xs text-slate-500">
                  {option.percentage === null ? 'Incomplete' : `${option.percentage}%`}
                  {option.isHighest ? ' · highest' : ''}
                </span>
              </label>
            ))}
          </div>
          {optionError && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{optionError}</p>}
        </fieldset>
        <TextAreaField
          label="Why this choice? (optional)"
          value={rationale}
          error={save.fields.rationale}
          onChange={(e) => setRationale(e.target.value)}
        />
        <TextField
          label="Review date"
          type="date"
          min={todayString()}
          hint="When you want to check how it turned out"
          value={reviewDate}
          error={missing.reviewDate ?? save.fields.reviewDate}
          onChange={(e) => setReviewDate(e.target.value)}
        />
        <Button type="submit" loading={save.saving}>
          Save final decision
        </Button>
      </form>
    </Card>
  );
}

function SavedDecision({ decision, final, mutate }: Props & { final: FinalRecord }) {
  const save = useSave();
  const chosen = final.snapshot.options.find((option) => option.id === final.chosenOptionId);

  return (
    <div className="space-y-4">
      <Card className="border-brand-200">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
          Decided on {formatTimestamp(final.decidedAt)}
        </p>
        <h2 className="mt-1 break-words text-xl font-bold">{chosen?.name}</h2>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm">{final.rationale ?? 'No rationale recorded.'}</p>
        <p className="mt-3 text-sm text-slate-500">Review date: {formatDate(final.reviewDate)}</p>
        {decision.status === 'decided' && (
          <div className="mt-4 space-y-2">
            {save.error && <Alert tone="error">{save.error}</Alert>}
            <Button
              variant="secondary"
              loading={save.saving}
              onClick={() => {
                if (window.confirm('Reopen this decision? The saved choice, rationale and review date will be discarded.')) {
                  void save.run(() => mutate(() => reopenDecision(decision.id)));
                }
              }}
            >
              Reopen decision
            </Button>
          </div>
        )}
      </Card>
      <ReviewPanel decision={decision} mutate={mutate} />
      <section className="space-y-2">
        <h2 className="text-base font-semibold">What you compared</h2>
        <ComparisonView
          criteria={final.snapshot.criteria}
          options={final.snapshot.options}
          chosenOptionId={final.chosenOptionId}
        />
      </section>
    </div>
  );
}

export function DecidePanel({ decision, mutate }: Props) {
  return decision.final ? (
    <SavedDecision decision={decision} final={decision.final} mutate={mutate} />
  ) : (
    <DecideForm decision={decision} mutate={mutate} />
  );
}
