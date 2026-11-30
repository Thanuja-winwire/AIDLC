import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCreateProduct } from '../hooks/useApi';
import { Button, Card, ErrorBanner, Field, Input, PageHeader, useToast } from '../components/ui';
import { todayIso } from '../lib/format';

const EMPTY = { name: '', model: '', serialNumber: '', purchaseDate: '', purchasePrice: '', retailer: '', warrantyMonths: '12' };

export default function ProductFormPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const create = useCreateProduct();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const local = {};
    if (!form.name.trim()) local.name = 'Product name is required';
    if (!form.model.trim()) local.model = 'Model is required';
    if (!form.serialNumber.trim()) local.serialNumber = 'Serial number is required';
    if (!form.purchaseDate) local.purchaseDate = 'Purchase date is required';
    else if (form.purchaseDate > todayIso()) local.purchaseDate = 'Purchase date cannot be in the future';
    const months = Number(form.warrantyMonths);
    if (form.warrantyMonths === '' || !Number.isInteger(months) || months < 0 || months > 120) local.warrantyMonths = 'Whole number between 0 and 120';
    if (form.purchasePrice !== '' && Number(form.purchasePrice) < 0) local.purchasePrice = 'Cannot be negative';
    setErrors(local);
    if (Object.keys(local).length) return;

    create.mutate(
      {
        name: form.name.trim(),
        model: form.model.trim(),
        serialNumber: form.serialNumber.trim(),
        purchaseDate: form.purchaseDate,
        purchasePrice: form.purchasePrice === '' ? null : Number(form.purchasePrice),
        retailer: form.retailer.trim() || null,
        warrantyMonths: months,
      },
      {
        onSuccess: (p) => {
          toast.success('Product registered');
          navigate(`/products/${p.id}`);
        },
        onError: (err) => setErrors(err.fieldErrors && Object.keys(err.fieldErrors).length ? err.fieldErrors : { form: err.message }),
      },
    );
  };

  return (
    <>
      <Link to="/products" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>
      <PageHeader title="Register a product" subtitle="Add the purchase details so we can track the warranty for you" />
      <Card className="max-w-2xl p-6">
        <form onSubmit={submit} className="space-y-5" noValidate>
          <ErrorBanner error={errors.form} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Product name" htmlFor="name" error={errors.name}>
              <Input id="name" value={form.name} invalid={!!errors.name} onChange={set('name')} />
            </Field>
            <Field label="Model" htmlFor="model" error={errors.model}>
              <Input id="model" value={form.model} invalid={!!errors.model} onChange={set('model')} />
            </Field>
            <Field label="Serial number" htmlFor="serialNumber" error={errors.serialNumber}>
              <Input id="serialNumber" value={form.serialNumber} invalid={!!errors.serialNumber} onChange={set('serialNumber')} />
            </Field>
            <Field label="Purchase date" htmlFor="purchaseDate" error={errors.purchaseDate}>
              <Input id="purchaseDate" type="date" max={todayIso()} value={form.purchaseDate} invalid={!!errors.purchaseDate} onChange={set('purchaseDate')} />
            </Field>
            <Field label="Warranty period (months)" htmlFor="warrantyMonths" error={errors.warrantyMonths} hint="Use 0 if there is no warranty">
              <Input id="warrantyMonths" type="number" min="0" max="120" value={form.warrantyMonths} invalid={!!errors.warrantyMonths} onChange={set('warrantyMonths')} />
            </Field>
            <Field label="Purchase price (optional)" htmlFor="purchasePrice" error={errors.purchasePrice}>
              <Input id="purchasePrice" type="number" min="0" step="0.01" value={form.purchasePrice} invalid={!!errors.purchasePrice} onChange={set('purchasePrice')} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Retailer (optional)" htmlFor="retailer" error={errors.retailer}>
                <Input id="retailer" value={form.retailer} onChange={set('retailer')} />
              </Field>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
            <Link to="/products">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" loading={create.isPending}>
              Register product
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
