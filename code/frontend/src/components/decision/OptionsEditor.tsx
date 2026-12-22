import { useState, type FormEvent } from 'react';
import { addOption, addPoint, removeOption, removePoint, updateOption, updatePoint } from '../../api/decisions';
import type { DecisionDetail, OptionView, PointType } from '../../api/types';
import { useSave, type Mutate } from '../../hooks/useDecision';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { TextField } from '../ui/Field';

/** A one-field form that clears itself once the value has been saved. */
export function AddForm({ label, button, onAdd }: { label: string; button: string; onAdd: (value: string) => Promise<void> }) {
  const [value, setValue] = useState('');
  const save = useSave();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (await save.run(() => onAdd(value))) setValue('');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <TextField label={label} value={value} error={save.error ?? undefined} onChange={(e) => setValue(e.target.value)} />
      </div>
      {/* The top margin lines the button up with the input, below its label. */}
      <Button type="submit" variant="secondary" loading={save.saving} className="mt-[26px]">
        {button}
      </Button>
    </form>
  );
}

type EditableTextProps = {
  value: string;
  /** Names the item for screen readers, for example "option Lisbon" */
  name: string;
  locked: boolean;
  onSave: (value: string) => Promise<void>;
  onRemove: () => Promise<void>;
  /** When set, removing asks for confirmation with this message */
  confirmRemove?: string;
  strong?: boolean;
};

export function EditableText({ value, name, locked, onSave, onRemove, confirmRemove, strong }: EditableTextProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const save = useSave();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (draft !== null && (await save.run(() => onSave(draft)))) setDraft(null);
  }

  function handleRemove() {
    if (confirmRemove && !window.confirm(confirmRemove)) return;
    void save.run(onRemove);
  }

  if (draft !== null && !locked) {
    return (
      <form onSubmit={handleSubmit} noValidate className="flex w-full flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextField label={`Edit ${name}`} value={draft} error={save.error ?? undefined} onChange={(e) => setDraft(e.target.value)} />
        </div>
        <Button type="submit" size="sm" loading={save.saving}>
          Save
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setDraft(null)}>
          Cancel
        </Button>
      </form>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-start justify-between gap-2">
        <span className={`min-w-0 break-words ${strong ? 'text-base font-semibold text-slate-900' : 'text-sm'}`}>{value}</span>
        {!locked && (
          <span className="flex shrink-0">
            <Button variant="ghost" size="sm" aria-label={`Edit ${name}`} onClick={() => setDraft(value)}>
              Edit
            </Button>
            <Button variant="ghost" size="sm" aria-label={`Remove ${name}`} loading={save.saving} onClick={handleRemove}>
              Remove
            </Button>
          </span>
        )}
      </div>
      {save.error && <p role="alert" className="text-xs font-medium text-rose-600">{save.error}</p>}
    </div>
  );
}

const pointGroups: { type: PointType; title: string; noun: string; style: string }[] = [
  { type: 'pro', title: 'Pros', noun: 'pro', style: 'border-emerald-200 bg-emerald-50/50' },
  { type: 'con', title: 'Cons', noun: 'con', style: 'border-rose-200 bg-rose-50/50' },
];

function OptionCard({ decisionId, option, locked, mutate }: { decisionId: string; option: OptionView; locked: boolean; mutate: Mutate }) {
  return (
    <Card>
      <EditableText
        strong
        value={option.name}
        name={`option ${option.name}`}
        locked={locked}
        confirmRemove={`Remove "${option.name}" with its pros, cons and ratings?`}
        onSave={(name) => mutate(() => updateOption(decisionId, option.id, name))}
        onRemove={() => mutate(() => removeOption(decisionId, option.id))}
      />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {pointGroups.map((group) => {
          const points = option.points.filter((point) => point.type === group.type);
          return (
            <section key={group.type} className={`rounded-lg border p-3 ${group.style}`}>
              <h3 className="mb-2 text-sm font-semibold">{group.title}</h3>
              {points.length === 0 && <p className="mb-2 text-xs text-slate-500">No {group.title.toLowerCase()} yet.</p>}
              <ul className="mb-2 space-y-1">
                {points.map((point) => (
                  <li key={point.id}>
                    <EditableText
                      value={point.text}
                      name={`${group.noun} ${point.text}`}
                      locked={locked}
                      onSave={(text) => mutate(() => updatePoint(decisionId, option.id, point.id, text))}
                      onRemove={() => mutate(() => removePoint(decisionId, option.id, point.id))}
                    />
                  </li>
                ))}
              </ul>
              {!locked && (
                <AddForm
                  label={`New ${group.noun} for ${option.name}`}
                  button="Add"
                  onAdd={(text) => mutate(() => addPoint(decisionId, option.id, group.type, text))}
                />
              )}
            </section>
          );
        })}
      </div>
    </Card>
  );
}

export function OptionsEditor({ decision, mutate }: { decision: DecisionDetail; mutate: Mutate }) {
  const locked = decision.status !== 'open';

  return (
    <div className="space-y-4">
      {decision.options.length === 0 ? (
        <EmptyState title="No options yet" description="Add each choice you are considering, then list its pros and cons." />
      ) : (
        <>
          <Alert tone="info">Pros and cons are notes to help you think. They do not change scores.</Alert>
          {decision.options.map((option) => (
            <OptionCard key={option.id} decisionId={decision.id} option={option} locked={locked} mutate={mutate} />
          ))}
        </>
      )}
      {!locked && (
        <Card>
          <AddForm label="New option" button="Add option" onAdd={(name) => mutate(() => addOption(decision.id, name))} />
        </Card>
      )}
    </div>
  );
}
