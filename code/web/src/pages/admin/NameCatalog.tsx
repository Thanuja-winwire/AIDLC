import { useState, type FormEvent } from 'react';
import { errorMessage } from '../../api/client';
import { Button } from '../../ui/Button';
import { Card, PageHeader } from '../../ui/Card';
import { ConfirmDialog, Dialog } from '../../ui/Dialog';
import { TextField } from '../../ui/Field';
import { Alert, EmptyState, ErrorState, Loading, useLoad, useToast } from '../../ui/States';

interface Item {
  id: number;
  name: string;
}

interface NameCatalogProps {
  title: string;
  description: string;
  /** Singular noun, lower case, e.g. "department". */
  noun: string;
  load: () => Promise<Item[]>;
  create: (name: string) => Promise<unknown>;
  rename: (id: number, name: string) => Promise<unknown>;
  remove: (id: number) => Promise<unknown>;
}

type Editing = { mode: 'add' } | { mode: 'rename'; item: Item } | { mode: 'delete'; item: Item } | null;

/** A list of named items with add, rename and delete. Used for departments and skills. */
export function NameCatalog({ title, description, noun, load, create, rename, remove }: NameCatalogProps) {
  const { data, error, loading, reload } = useLoad(load);
  const toast = useToast();
  const [editing, setEditing] = useState<Editing>(null);

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        action={<Button onClick={() => setEditing({ mode: 'add' })}>Add {noun}</Button>}
      />
      {loading && <Loading />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data &&
        (data.length === 0 ? (
          <Card>
            <EmptyState title={`No ${noun}s yet`} message={`Add the first ${noun} to get started.`} />
          </Card>
        ) : (
          <Card>
            <ul className="divide-y divide-slate-100">
              {data.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 px-6 py-3">
                  <span className="font-medium">{item.name}</span>
                  <span className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setEditing({ mode: 'rename', item })}>
                      Rename<span className="sr-only"> {item.name}</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditing({ mode: 'delete', item })}>
                      Delete<span className="sr-only"> {item.name}</span>
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ))}

      {editing && editing.mode !== 'delete' && (
        <NameDialog
          title={editing.mode === 'add' ? `Add ${noun}` : `Rename ${noun}`}
          initial={editing.mode === 'rename' ? editing.item.name : ''}
          label={`${noun.charAt(0).toUpperCase()}${noun.slice(1)} name`}
          onClose={() => setEditing(null)}
          onSave={async (name) => {
            if (editing.mode === 'add') await create(name);
            else await rename(editing.item.id, name);
            setEditing(null);
            toast(editing.mode === 'add' ? `${name} added` : `Renamed to ${name}`);
            await reload();
          }}
        />
      )}
      {editing && editing.mode === 'delete' && (
        <DeleteConfirm
          noun={noun}
          item={editing.item}
          onClose={() => setEditing(null)}
          onDelete={async () => {
            await remove(editing.item.id);
            setEditing(null);
            toast(`${editing.item.name} deleted`);
            await reload();
          }}
        />
      )}
    </>
  );
}

function NameDialog({
  title,
  initial,
  label,
  onClose,
  onSave,
}: {
  title: string;
  initial: string;
  label: string;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState(initial);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFieldError('Enter a name.');
      return;
    }
    if (trimmed.length > 100) {
      setFieldError('Use 100 characters or fewer.');
      return;
    }
    setFieldError(undefined);
    setBusy(true);
    setError(null);
    try {
      await onSave(trimmed);
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <TextField label={label} value={name} error={fieldError} onChange={(e) => setName(e.target.value)} />
        {error && <Alert>{error}</Alert>}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={busy}>
            Save
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function DeleteConfirm({
  noun,
  item,
  onClose,
  onDelete,
}: {
  noun: string;
  item: Item;
  onClose: () => void;
  onDelete: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <ConfirmDialog
      title={`Delete ${noun}`}
      message={`Delete ${item.name}? This cannot be undone.`}
      confirmLabel="Delete"
      busy={busy}
      error={error}
      onClose={onClose}
      onConfirm={async () => {
        setBusy(true);
        setError(null);
        try {
          await onDelete();
        } catch (failure) {
          setError(errorMessage(failure));
          setBusy(false);
        }
      }}
    />
  );
}
