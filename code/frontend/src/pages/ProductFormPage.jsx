import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApiMutation } from '../hooks/useApi.js';
import { Button, ErrorBanner, Field, PageHeader, useToast } from '../components/ui.jsx';

const today = () => new Date().toISOString().slice(0, 10);

export default function ProductFormPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', model: '', serialNumber: '', purchaseDate: '', purchasePrice: '', retailer: '', warrantyMonths: 12 });
  const [errs, setErrs] = useState({});
  const m = useApiMutation((body) => api.post('/products', body), ['products']);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const fe = (k) => errs[k] || m.error?.fieldErrors?.[k];

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Product name is required';
    if (!form.model.trim()) next.model = 'Model is required';
    if (!form.serialNumber.trim()) next.serialNumber = 'Serial number is required';
    if (!form.purchaseDate) next.purchaseDate = 'Purchase date is required';
    else if (form.purchaseDate > today()) next.purchaseDate = 'Purchase date cannot be in the future';
    const wm = Number(form.warrantyMonths);
    if (!Number.isInteger(wm) || wm < 0 || wm > 120) next.warrantyMonths = 'Enter a whole number between 0 and 120';
    if (form.purchasePrice !== '' && Number(form.purchasePrice) < 0) next.purchasePrice = 'Price cannot be negative';
    setErrs(next);
    if (Object.keys(next).length) return;
    m.mutate(
      {
        name: form.name.trim(),
        model: form.model.trim(),
        serialNumber: form.serialNumber.trim(),
        purchaseDate: form.purchaseDate,
        purchasePrice: form.purchasePrice === '' ? null : Number(form.purchasePrice),
        retailer: form.retailer.trim() || null,
        warrantyMonths: wm,
      },
      { onSuccess: (p) => { toast('Product registered'); navigate(`/products/${p.id}`); } },
    );
  };

  const hasFieldErrors = Object.keys(m.error?.fieldErrors || {}).length > 0;
  return (
    <>
      <PageHeader title="Register a product" subtitle="Enter purchase details to start tracking the warranty" />
      <form onSubmit={submit} noValidate className="card max-w-2xl space-y-5 p-6">
        <ErrorBanner error={hasFieldErrors ? null : m.error} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" error={fe('name')}><input className={`input ${fe('name') ? 'input-error' : ''}`} value={form.name} onChange={set('name')} /></Field>
          <Field label="Model" error={fe('model')}><input className={`input ${fe('model') ? 'input-error' : ''}`} value={form.model} onChange={set('model')} /></Field>
          <Field label="Serial number" error={fe('serialNumber')}><input className={`input font-mono ${fe('serialNumber') ? 'input-error' : ''}`} value={form.serialNumber} onChange={set('serialNumber')} /></Field>
          <Field label="Purchase date" error={fe('purchaseDate')}><input type="date" max={today()} className={`input ${fe('purchaseDate') ? 'input-error' : ''}`} value={form.purchaseDate} onChange={set('purchaseDate')} /></Field>
          <Field label="Purchase price (optional)" error={fe('purchasePrice')}><input type="number" min="0" step="0.01" className="input" value={form.purchasePrice} onChange={set('purchasePrice')} /></Field>
          <Field label="Retailer (optional)"><input className="input" value={form.retailer} onChange={set('retailer')} /></Field>
          <Field label="Warranty period (months)" error={fe('warrantyMonths')} hint="0 means no warranty"><input type="number" min="0" max="120" className={`input ${fe('warrantyMonths') ? 'input-error' : ''}`} value={form.warrantyMonths} onChange={set('warrantyMonths')} /></Field>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/products')}>Cancel</Button>
          <Button type="submit" loading={m.isPending}>Register product</Button>
        </div>
      </form>
    </>
  );
}
