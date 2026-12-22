import { useState, type FormEvent } from 'react';
import { addCriterion, removeCriterion, setRating, updateCriterion } from '../../api/decisions';
import type { DecisionDetail } from '../../api/types';
import { useSave, type Mutate } from '../../hooks/useDecision';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { SelectField, TextField } from '../ui/Field';
import { EditableText } from './OptionsEditor';

const scale = [1, 2, 3, 4, 5];

const selectStyle =
  'rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm shadow-sm focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-100';

function AddCriterionForm({ decisionId, mutate }: { decisionId: string; mutate: Mutate }) {
  const [name, setName] = useState('');
  const [weight, setWeight] = useState(3);
  const save = useSave();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (await save.run(() => mutate(() => addCriterion(decisionId, name, weight)))) setName('');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {save.error && !save.fields.name && <Alert tone="error">{save.error}</Alert>}
      <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
        <TextField
          label="New criterion"
          placeholder="Salary, commute, growth…"
          value={name}
          error={save.fields.name}
          onChange={(e) => setName(e.target.value)}
        />
        <SelectField label="Priority weight" value={weight} onChange={(e) => setWeight(Number(e.target.value))}>
          {scale.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </SelectField>
      </div>
      <Button type="submit" variant="secondary" loading={save.saving}>
        Add criterion
      </Button>
    </form>
  );
}

export function CriteriaRatingsEditor({ decision, mutate }: { decision: DecisionDetail; mutate: Mutate }) {
  const { id, criteria, options } = decision;
  const locked = decision.status !== 'open';
  const save = useSave();
  // Values picked but not yet confirmed by the server, so a select does not jump back while saving.
  const [drafts, setDrafts] = useState<Record<string, number>>({});

  async function saveValue(key: string, value: number, change: Parameters<Mutate>[0]) {
    setDrafts((current) => ({ ...current, [key]: value }));
    await save.run(() => mutate(change));
    setDrafts((current) => {
      if (current[key] !== value) return current;
      const rest = { ...current };
      delete rest[key];
      return rest;
    });
  }

  return (
    <div className="space-y-4">
      <Alert tone="info">
        Weights show how much a criterion matters. In ratings, 5 is always the most favourable, so for something like cost,
        give the cheapest option a 5.
      </Alert>

      <p role="status" aria-live="polite" className="min-h-5 text-right text-xs text-slate-500">
        {save.saving ? 'Saving…' : save.saved && !save.error ? '✓ Saved' : ''}
      </p>
      {save.error && <Alert tone="error">Could not save: {save.error}</Alert>}

      <Card>
        <h2 className="mb-3 text-base font-semibold">Criteria</h2>
        {criteria.length === 0 && <p className="mb-3 text-sm text-slate-500">No criteria yet. Add what matters to you.</p>}
        <ul className="mb-4 divide-y divide-slate-100">
          {criteria.map((criterion) => (
            <li key={criterion.id} className="flex flex-wrap items-center gap-3 py-2">
              <div className="min-w-0 flex-1">
                <EditableText
                  value={criterion.name}
                  name={`criterion ${criterion.name}`}
                  locked={locked}
                  confirmRemove={`Remove "${criterion.name}" and its ratings?`}
                  onSave={(name) => mutate(() => updateCriterion(id, criterion.id, { name }))}
                  onRemove={() => mutate(() => removeCriterion(id, criterion.id))}
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                Weight
                <select
                  aria-label={`Weight for ${criterion.name}`}
                  className={selectStyle}
                  disabled={locked}
                  value={drafts[criterion.id] ?? criterion.weight}
                  onChange={(e) => {
                    const weight = Number(e.target.value);
                    void saveValue(criterion.id, weight, () => updateCriterion(id, criterion.id, { weight }));
                  }}
                >
                  {scale.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          ))}
        </ul>
        {!locked && <AddCriterionForm decisionId={id} mutate={mutate} />}
      </Card>

      {criteria.length === 0 || options.length === 0 ? (
        <EmptyState
          title="Nothing to rate yet"
          description={
            options.length === 0
              ? 'Add options on the Options tab, then rate them here.'
              : 'Add at least one criterion to start rating your options.'
          }
        />
      ) : (
        options.map((option) => (
          <Card key={option.id}>
            <h2 className="mb-2 break-words text-base font-semibold">{option.name}</h2>
            <ul className="divide-y divide-slate-100">
              {criteria.map((criterion) => {
                const key = `${option.id}:${criterion.id}`;
                return (
                  <li key={criterion.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="min-w-0 break-words">{criterion.name}</span>
                    <select
                      aria-label={`Rating for ${option.name} on ${criterion.name}`}
                      className={selectStyle}
                      disabled={locked}
                      value={drafts[key] ?? option.ratings[criterion.id] ?? ''}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        void saveValue(key, value, () => setRating(id, option.id, criterion.id, value));
                      }}
                    >
                      <option value="" disabled>
                        Rate…
                      </option>
                      {scale.map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))
      )}
    </div>
  );
}
