import { useState, type FormEvent } from 'react';
import { errorMessage } from '../../api/client';
import { catalogApi, meApi } from '../../api/endpoints';
import { LEVEL_LABELS, type Level, type UserSkill } from '../../api/types';
import { LevelBadge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card, PageHeader } from '../../ui/Card';
import { ConfirmDialog } from '../../ui/Dialog';
import { SelectField } from '../../ui/Field';
import { Alert, EmptyState, ErrorState, Loading, useLoad, useToast } from '../../ui/States';

const LEVELS = Object.keys(LEVEL_LABELS) as Level[];
const loadSkillsData = () => Promise.all([meApi.skills(), catalogApi.skills()]);

export function SkillsPage() {
  const { data, error, loading, reload } = useLoad(loadSkillsData);
  const toast = useToast();
  const [skillId, setSkillId] = useState('');
  const [level, setLevel] = useState<Level>('beginner');
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<UserSkill | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const mine = data?.[0] ?? [];
  const owned = new Set(mine.map((s) => s.skill_id));
  const available = (data?.[1] ?? []).filter((s) => !owned.has(s.id));

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!skillId) {
      setFormError('Choose a skill to add.');
      return;
    }
    setAdding(true);
    setFormError(null);
    try {
      await meApi.addSkill(Number(skillId), level);
      setSkillId('');
      toast('Skill added to your profile');
      await reload();
    } catch (failure) {
      setFormError(errorMessage(failure));
    } finally {
      setAdding(false);
    }
  }

  async function changeLevel(skill: UserSkill, next: Level) {
    setRowError(null);
    try {
      await meApi.changeLevel(skill.skill_id, next);
      toast(`${skill.skill_name} is now ${LEVEL_LABELS[next]}`);
      await reload();
    } catch (failure) {
      setRowError(errorMessage(failure));
    }
  }

  async function remove() {
    if (!removing) return;
    setRemoveBusy(true);
    setRemoveError(null);
    try {
      await meApi.removeSkill(removing.skill_id);
      toast(`${removing.skill_name} removed`);
      setRemoving(null);
      await reload();
    } catch (failure) {
      setRemoveError(errorMessage(failure));
    } finally {
      setRemoveBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="My skills" description="Keep your skills and proficiency levels up to date." />
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            {rowError && (
              <div className="p-4 pb-0">
                <Alert>{rowError}</Alert>
              </div>
            )}
            {mine.length === 0 ? (
              <EmptyState title="No skills yet" message="Add your first skill using the form to build your profile." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {mine.map((skill) => (
                  <li key={skill.skill_id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{skill.skill_name}</span>
                      <LevelBadge level={skill.level} />
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Level for ${skill.skill_name}`}
                        className="input !w-auto"
                        value={skill.level}
                        onChange={(e) => void changeLevel(skill, e.target.value as Level)}
                      >
                        {LEVELS.map((l) => (
                          <option key={l} value={l}>
                            {LEVEL_LABELS[l]}
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${skill.skill_name}`}
                        onClick={() => {
                          setRemoveError(null);
                          setRemoving(skill);
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="h-fit p-6">
            <h2 className="mb-4 text-base font-semibold">Add a skill</h2>
            <form onSubmit={add} className="space-y-4" noValidate>
              <SelectField label="Skill" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
                <option value="">Choose a skill…</option>
                {available.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </SelectField>
              <SelectField label="Level" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {LEVEL_LABELS[l]}
                  </option>
                ))}
              </SelectField>
              {formError && <Alert>{formError}</Alert>}
              <Button type="submit" busy={adding} className="w-full">
                Add skill
              </Button>
            </form>
          </Card>
        </div>
      )}
      {removing && (
        <ConfirmDialog
          title="Remove skill"
          message={`Remove ${removing.skill_name} from your profile?`}
          confirmLabel="Remove"
          busy={removeBusy}
          error={removeError}
          onConfirm={remove}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
