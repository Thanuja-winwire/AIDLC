import { useState } from 'react'

export default function ServiceForm({ initial, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [price, setPrice] = useState(initial?.price ?? '')
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const value = Number(price)
    if (!name.trim()) return setError('Name is required')
    if (price === '' || Number.isNaN(value) || value < 0) return setError('Price must be 0 or more')
    setError(null)
    setSaving(true)
    try {
      await onSubmit({ name: name.trim(), description, price: value.toFixed(2) })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">{initial ? 'Edit service' : 'New service'}</h2>
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      <div>
        <label htmlFor="svc-name" className="mb-1 block text-sm font-medium text-slate-700">Name</label>
        <input id="svc-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label htmlFor="svc-desc" className="mb-1 block text-sm font-medium text-slate-700">Description</label>
        <textarea id="svc-desc" rows={2} className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label htmlFor="svc-price" className="mb-1 block text-sm font-medium text-slate-700">Price</label>
        <input id="svc-price" type="number" step="0.01" min="0" className="input" value={price} onChange={(e) => setPrice(e.target.value)} />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  )
}
