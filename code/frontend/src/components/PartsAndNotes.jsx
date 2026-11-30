import { useState } from 'react';
import { MessageSquare, Package, Plus, Trash2 } from 'lucide-react';
import { Button, Card, EmptyState, ErrorBanner, Field, Input, SkeletonRows, Textarea, useToast } from './ui';
import { useAddNote, useAddPart, useNotes, useParts, useRemovePart } from '../hooks/useApi';
import { formatDateTime, formatMoney } from '../lib/format';

function AddPartForm({ requestId }) {
  const add = useAddPart();
  const toast = useToast();
  const [form, setForm] = useState({ partName: '', partNumber: '', quantity: '1', unitCost: '' });
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const local = {};
    if (!form.partName.trim()) local.partName = 'Part name is required';
    const qty = Number(form.quantity);
    if (!Number.isInteger(qty) || qty < 1) local.quantity = 'Whole number, 1 or more';
    if (form.unitCost !== '' && Number(form.unitCost) < 0) local.unitCost = 'Cannot be negative';
    setErrors(local);
    if (Object.keys(local).length) return;

    add.mutate(
      {
        requestId,
        partName: form.partName.trim(),
        partNumber: form.partNumber.trim() || null,
        quantity: qty,
        unitCost: form.unitCost === '' ? null : Number(form.unitCost),
      },
      {
        onSuccess: () => {
          setForm({ partName: '', partNumber: '', quantity: '1', unitCost: '' });
          setErrors({});
          toast.success('Part logged');
        },
        onError: (err) => setErrors(err.fieldErrors && Object.keys(err.fieldErrors).length ? err.fieldErrors : { form: err.message }),
      },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-3 border-t border-slate-200 bg-slate-50 p-4">
      <ErrorBanner error={errors.form} />
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <Field label="Part name" htmlFor="partName" error={errors.partName}>
            <Input id="partName" value={form.partName} invalid={!!errors.partName} onChange={set('partName')} />
          </Field>
        </div>
        <Field label="Part number" htmlFor="partNumber" error={errors.partNumber}>
          <Input id="partNumber" value={form.partNumber} onChange={set('partNumber')} />
        </Field>
        <Field label="Quantity" htmlFor="quantity" error={errors.quantity}>
          <Input id="quantity" type="number" min="1" value={form.quantity} invalid={!!errors.quantity} onChange={set('quantity')} />
        </Field>
        <Field label="Unit cost" htmlFor="unitCost" error={errors.unitCost}>
          <Input id="unitCost" type="number" min="0" step="0.01" value={form.unitCost} invalid={!!errors.unitCost} onChange={set('unitCost')} />
        </Field>
      </div>
      <Button type="submit" icon={Plus} loading={add.isPending}>
        Log part
      </Button>
    </form>
  );
}

function PartsSection({ requestId, canEdit, isAdmin }) {
  const { data, isLoading, error, refetch } = useParts(requestId);
  const remove = useRemovePart();
  const toast = useToast();

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
        <Package className="h-5 w-5 text-slate-400" />
        <h2>Replacement parts</h2>
      </div>
      {isLoading ? (
        <SkeletonRows rows={2} />
      ) : error ? (
        <div className="p-4">
          <ErrorBanner error={error} onRetry={refetch} />
        </div>
      ) : data.length === 0 ? (
        <EmptyState icon={Package} title="No parts logged" description="Replacement parts used in this repair will appear here." />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-2.5 font-medium">Part</th>
                <th className="px-3 py-2.5 font-medium">Qty</th>
                <th className="px-3 py-2.5 font-medium">Unit cost</th>
                <th className="px-3 py-2.5 font-medium">Added by</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3">
                    <div className="font-medium text-slate-900">{p.partName}</div>
                    {p.partNumber && <div className="text-xs text-slate-500">#{p.partNumber}</div>}
                  </td>
                  <td className="px-3 py-3">{p.quantity}</td>
                  <td className="px-3 py-3">{formatMoney(p.unitCost)}</td>
                  <td className="px-3 py-3 text-slate-500">
                    {p.addedByName}
                    <div className="text-xs">{formatDateTime(p.addedAt)}</div>
                  </td>
                  <td className="px-3 py-3 text-right">
                    {canEdit && isAdmin && (
                      <button
                        aria-label={`Remove ${p.partName}`}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        onClick={() =>
                          remove.mutate(
                            { requestId, partId: p.id },
                            { onSuccess: () => toast.success('Part removed'), onError: (e) => toast.error(e.message) },
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {canEdit && <AddPartForm requestId={requestId} />}
    </Card>
  );
}

function NotesSection({ requestId, canEdit }) {
  const { data, isLoading, error, refetch } = useNotes(requestId);
  const add = useAddNote();
  const toast = useToast();
  const [text, setText] = useState('');
  const [formError, setFormError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setFormError('Write a note first');
      return;
    }
    setFormError('');
    add.mutate(
      { requestId, text: text.trim() },
      {
        onSuccess: () => {
          setText('');
          toast.success('Note added');
        },
        onError: (err) => setFormError(err.message),
      },
    );
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4">
        <MessageSquare className="h-5 w-5 text-slate-400" />
        <h2>Repair notes</h2>
      </div>
      {isLoading ? (
        <SkeletonRows rows={2} />
      ) : error ? (
        <div className="p-4">
          <ErrorBanner error={error} onRetry={refetch} />
        </div>
      ) : data.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No notes yet" description="Technician and admin notes about this repair will appear here." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.map((n) => (
            <li key={n.id} className="px-5 py-4">
              <p className="whitespace-pre-wrap text-slate-800">{n.text}</p>
              <p className="mt-1 text-xs text-slate-500">
                {n.authorName} · {formatDateTime(n.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
      {canEdit && (
        <form onSubmit={submit} className="space-y-3 border-t border-slate-200 bg-slate-50 p-4">
          <Field label="Add a note" htmlFor="noteText" error={formError}>
            <Textarea id="noteText" rows={3} value={text} invalid={!!formError} maxLength={2000} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Button type="submit" icon={Plus} loading={add.isPending}>
            Add note
          </Button>
        </form>
      )}
    </Card>
  );
}

export default function PartsAndNotes({ requestId, canEdit, isAdmin }) {
  return (
    <div className="space-y-6">
      <PartsSection requestId={requestId} canEdit={canEdit} isAdmin={isAdmin} />
      <NotesSection requestId={requestId} canEdit={canEdit} />
    </div>
  );
}
