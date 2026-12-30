import { useState, type FormEvent } from 'react';
import { errorMessage } from '../../api/client';
import { adminApi, catalogApi } from '../../api/endpoints';
import type { Program } from '../../api/types';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { TextAreaField, TextField } from '../../ui/Field';
import { Alert, Loading, useLoad } from '../../ui/States';

interface ProgramDialogProps {
  /** The program being edited; omit to add one. */
  program?: Program;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function ProgramDialog({ program, onClose, onSaved }: ProgramDialogProps) {
  const { data: skills, error: loadError, loading } = useLoad(catalogApi.skills);
  const [title, setTitle] = useState(program?.title ?? '');
  const [description, setDescription] = useState(program?.description ?? '');
  const [skillIds, setSkillIds] = useState<number[]>(program?.skills.map((s) => s.id) ?? []);
  const [isActive, setIsActive] = useState(program?.is_active ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function toggle(id: number) {
    setSkillIds((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!title.trim()) found.title = 'Enter a title.';
    else if (title.trim().length > 150) found.title = 'Use 150 characters or fewer.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    setError(null);
    try {
      if (!program) {
        await adminApi.createProgram({ title: title.trim(), description: description.trim(), skill_ids: skillIds });
        onSaved(`${title.trim()} added`);
      } else {
        await adminApi.updateProgram(program.id, {
          title: title.trim(),
          description: description.trim(),
          skill_ids: skillIds,
          is_active: isActive,
        });
        onSaved(`${title.trim()} updated`);
      }
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  return (
    <Dialog title={program ? `Edit ${program.title}` : 'Add program'} onClose={onClose}>
      {loading && <Loading />}
      {loadError && <Alert>{loadError}</Alert>}
      {skills && (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <TextField label="Title" value={title} error={errors.title} onChange={(e) => setTitle(e.target.value)} />
          <TextAreaField label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-slate-700">Skills developed</legend>
            {skills.length === 0 ? (
              <p className="text-sm text-slate-500">No skills in the catalog yet.</p>
            ) : (
              <div className="grid max-h-44 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-slate-200 p-3 sm:grid-cols-2">
                {skills.map((skill) => (
                  <label key={skill.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                      checked={skillIds.includes(skill.id)}
                      onChange={() => toggle(skill.id)}
                    />
                    {skill.name}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
          {program && (
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Active
            </label>
          )}
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" busy={busy}>
              {program ? 'Save changes' : 'Add program'}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
