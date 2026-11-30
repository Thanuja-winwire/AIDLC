import { useState } from 'react';
import { Lock, StickyNote, Trash2, Wrench } from 'lucide-react';
import { api } from '../api/client.js';
import { useApiMutation, useNotes, useParts } from '../hooks/useApi.js';
import { formatDateTime, formatMoney } from '../lib/format.js';
import { Button, ErrorBanner, Field, Skeleton, useToast } from './ui.jsx';

export default function PartsAndNotes({ request, user }) {
  const locked = request.status === 'COMPLETED' || request.status === 'CANCELLED';
  const canWrite = !locked && (user.role === 'TECHNICIAN' || user.role === 'ADMIN');
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <PartsCard request={request} user={user} canWrite={canWrite} locked={locked} />
      <NotesCard request={request} canWrite={canWrite} locked={locked} />
    </div>
  );
}

function LockedNote() {
  return (
    <p className="mb-3 flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
      <Lock size={14} /> This request is closed, so it can no longer be edited.
    </p>
  );
}

function PartsCard({ request, user, canWrite, locked }) {
  const id = request.id;
  const { data: parts, isLoading, error } = useParts(id);
  const toast = useToast();
  const [form, setForm] = useState({ partName: '', partNumber: '', quantity: 1, unitCost: '' });
  const [errs, setErrs] = useState({});
  const add = useApiMutation((body) => api.post(`/service-requests/${id}/parts`, body), ['parts', 'history']);
  const remove = useApiMutation((partId) => api.del(`/service-requests/${id}/parts/${partId}`), ['parts', 'history']);

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.partName.trim()) next.partName = 'Part name is required';
    if (!Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 1) next.quantity = 'Quantity must be at least 1';
    if (form.unitCost !== '' && Number(form.unitCost) < 0) next.unitCost = 'Cost cannot be negative';
    setErrs(next);
    if (Object.keys(next).length) return;
    add.mutate(
      {
        partName: form.partName.trim(),
        partNumber: form.partNumber.trim() || null,
        quantity: Number(form.quantity),
        unitCost: form.unitCost === '' ? null : Number(form.unitCost),
      },
      {
        onSuccess: () => { setForm({ partName: '', partNumber: '', quantity: 1, unitCost: '' }); toast('Part logged'); },
      },
    );
  };
  const fe = (k) => errs[k] || add.error?.fieldErrors?.[k];

  return (
    <section className="card p-5">
      <h3 className="mb-3 flex items-center gap-2"><Wrench size={18} className="text-brand-600" /> Replacement parts</h3>
      {locked && <LockedNote />}
      <ErrorBanner error={error} />
      {isLoading ? <Skeleton className="h-16 w-full" /> : parts?.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-slate-500">No parts logged yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {parts.map((p) => (
            <li key={p.id} className="flex items-start justify-between gap-3 py-2.5">
              <div>
                <p className="font-medium text-slate-900">{p.partName} <span className="text-slate-500">x{p.quantity}</span></p>
                <p className="text-xs text-slate-500">
                  {p.partNumber ? `#${p.partNumber} - ` : ''}{formatMoney(p.unitCost)} - {p.addedByName}, {formatDateTime(p.addedAt)}
                </p>
              </div>
              {canWrite && user.role === 'ADMIN' && (
                <button className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove part" onClick={() => remove.mutate(p.id)}>
                  <Trash2 size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canWrite && (
        <form onSubmit={submit} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <ErrorBanner error={add.error && Object.keys(add.error.fieldErrors || {}).length === 0 ? add.error : null} />
          <Field label="Part name" error={fe('partName')}>
            <input className="input" value={form.partName} onChange={(e) => setForm({ ...form, partName: e.target.value })} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Part no.">
              <input className="input" value={form.partNumber} onChange={(e) => setForm({ ...form, partNumber: e.target.value })} />
            </Field>
            <Field label="Qty" error={fe('quantity')}>
              <input type="number" min="1" className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </Field>
            <Field label="Unit cost" error={fe('unitCost')}>
              <input type="number" min="0" step="0.01" className="input" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} />
            </Field>
          </div>
          <Button type="submit" loading={add.isPending}>Add part</Button>
        </form>
      )}
    </section>
  );
}

function NotesCard({ request, canWrite, locked }) {
  const id = request.id;
  const { data: notes, isLoading, error } = useNotes(id);
  const toast = useToast();
  const [text, setText] = useState('');
  const add = useApiMutation((body) => api.post(`/service-requests/${id}/notes`, body), ['notes', 'history']);

  return (
    <section className="card p-5">
      <h3 className="mb-3 flex items-center gap-2"><StickyNote size={18} className="text-brand-600" /> Repair notes</h3>
      {locked && <LockedNote />}
      <ErrorBanner error={error} />
      {isLoading ? <Skeleton className="h-16 w-full" /> : notes?.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-slate-500">No notes yet.</p>
      ) : (
        <ul className="space-y-3">
          {notes.map((n) => (
            <li key={n.id} className="rounded-lg bg-slate-50 p-3">
              <p className="whitespace-pre-wrap text-slate-800">{n.text}</p>
              <p className="mt-1 text-xs text-slate-500">{n.authorName} - {formatDateTime(n.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
      {canWrite && (
        <form
          className="mt-4 space-y-3 border-t border-slate-100 pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            add.mutate({ text: text.trim() }, { onSuccess: () => { setText(''); toast('Note added'); } });
          }}
        >
          <ErrorBanner error={add.error} />
          <Field label="Add a note">
            <textarea className="input" rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Button type="submit" loading={add.isPending} disabled={!text.trim()}>Add note</Button>
        </form>
      )}
    </section>
  );
}
