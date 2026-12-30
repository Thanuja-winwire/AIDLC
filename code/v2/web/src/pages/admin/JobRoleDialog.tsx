import { useRef, useState, type FormEvent } from 'react';
import { errorMessage } from '../../api/client';
import { adminApi, catalogApi } from '../../api/endpoints';
import { LEVEL_LABELS, type JobRole, type Level } from '../../api/types';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { SelectField, TextField } from '../../ui/Field';
import { Alert, Loading, useLoad } from '../../ui/States';

interface JobRoleDialogProps {
  /** The job role being edited; omit to add one. */
  jobRole?: JobRole;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface SkillRow {
  /** Stays with the row when others are removed. */
  key: number;
  skillId: string;
  level: Level;
}

export function JobRoleDialog({ jobRole, onClose, onSaved }: JobRoleDialogProps) {
  const { data: skills, error: loadError, loading } = useLoad(catalogApi.skills);
  const [name, setName] = useState(jobRole?.name ?? '');
  const [rows, setRows] = useState<SkillRow[]>(
    () =>
      jobRole?.skills.map((skill, index) => ({
        key: index,
        skillId: String(skill.skill_id),
        level: skill.minimum_level,
      })) ?? [],
  );
  const nextKey = useRef(rows.length);
  const [nameError, setNameError] = useState<string>();
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function addRow() {
    const key = nextKey.current++;
    setRows((current) => [...current, { key, skillId: '', level: 'beginner' }]);
  }

  function changeRow(key: number, change: Partial<SkillRow>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    let invalidName: string | undefined;
    if (!trimmed) invalidName = 'Enter a name.';
    else if (trimmed.length > 100) invalidName = 'Use 100 characters or fewer.';
    const invalidRows: Record<number, string> = {};
    for (const row of rows) {
      if (!row.skillId) invalidRows[row.key] = 'Choose a skill.';
    }
    setNameError(invalidName);
    setRowErrors(invalidRows);
    if (invalidName || Object.keys(invalidRows).length > 0) return;

    const data = {
      name: trimmed,
      skills: rows.map((row) => ({ skill_id: Number(row.skillId), minimum_level: row.level })),
    };
    setBusy(true);
    setError(null);
    try {
      if (jobRole) await adminApi.updateJobRole(jobRole.id, data);
      else await adminApi.createJobRole(data);
      onSaved(`${trimmed} ${jobRole ? 'updated' : 'added'}`);
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  return (
    <Dialog title={jobRole ? `Edit ${jobRole.name}` : 'Add job role'} onClose={onClose}>
      {loading && <Loading />}
      {loadError && <Alert>{loadError}</Alert>}
      {skills && (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <TextField label="Name" value={name} error={nameError} onChange={(e) => setName(e.target.value)} />
          <fieldset className="space-y-3">
            <legend className="mb-1.5 text-sm font-medium text-slate-700">Required skills</legend>
            {rows.length === 0 && (
              <p className="rounded-lg border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
                {skills.length === 0 ? 'No skills in the catalog yet.' : 'No required skills yet.'}
              </p>
            )}
            {rows.map((row, index) => {
              const chosenElsewhere = new Set(rows.filter((other) => other.key !== row.key).map((other) => other.skillId));
              return (
                <div key={row.key} className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
                  <SelectField
                    label={`Skill ${index + 1}`}
                    value={row.skillId}
                    error={rowErrors[row.key]}
                    onChange={(e) => changeRow(row.key, { skillId: e.target.value })}
                  >
                    <option value="">Choose a skill</option>
                    {skills
                      .filter((skill) => !chosenElsewhere.has(String(skill.id)))
                      .map((skill) => (
                        <option key={skill.id} value={skill.id}>
                          {skill.name}
                        </option>
                      ))}
                  </SelectField>
                  <SelectField
                    label={`Minimum level ${index + 1}`}
                    value={row.level}
                    onChange={(e) => changeRow(row.key, { level: e.target.value as Level })}
                  >
                    {(Object.keys(LEVEL_LABELS) as Level[]).map((level) => (
                      <option key={level} value={level}>
                        {LEVEL_LABELS[level]}
                      </option>
                    ))}
                  </SelectField>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="sm:mt-7"
                    onClick={() => setRows((current) => current.filter((other) => other.key !== row.key))}
                  >
                    Remove<span className="sr-only"> skill {index + 1}</span>
                  </Button>
                </div>
              );
            })}
            <Button variant="secondary" size="sm" onClick={addRow} disabled={rows.length >= skills.length}>
              Add required skill
            </Button>
          </fieldset>
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" busy={busy}>
              {jobRole ? 'Save changes' : 'Add job role'}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
