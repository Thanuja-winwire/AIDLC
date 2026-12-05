import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { Button, Card, ErrorBanner, Field, Loading, PageHeader } from '../components/ui'

export default function ProjectForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', budget: '', deadline: '' })
  const [reqs, setReqs] = useState([''])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(Boolean(id))

  useEffect(() => {
    if (!id) return
    api.get(`/api/projects/${id}`)
      .then((p) => {
        setForm({ title: p.title, description: p.description, budget: p.budget, deadline: p.deadline || '' })
        setReqs(p.requirements.length ? p.requirements.map((r) => r.text) : [''])
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const setReq = (i, v) => setReqs(reqs.map((r, j) => (j === i ? v : r)))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const body = { title: form.title, description: form.description, budget: Number(form.budget), deadline: form.deadline || null, requirements: reqs.filter((r) => r.trim()) }
    try {
      const saved = id ? await api.put(`/api/projects/${id}`, body) : await api.post('/api/projects', body)
      navigate(`/projects/${saved.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loading />

  return (
    <>
      <PageHeader title={id ? 'Edit project' : 'New project'} subtitle="Describe the work and list what you need delivered." />
      <form onSubmit={submit} className="max-w-2xl space-y-5">
        <ErrorBanner message={error} />
        <Card title="Details">
          <div className="space-y-4">
            <Field label="Title"><input className="input" required minLength={3} maxLength={150} value={form.title} onChange={set('title')} /></Field>
            <Field label="Description"><textarea className="input min-h-28" required value={form.description} onChange={set('description')} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Budget (USD)"><input className="input" type="number" required min="0.01" step="0.01" value={form.budget} onChange={set('budget')} /></Field>
              <Field label="Deadline (optional)"><input className="input" type="date" value={form.deadline} onChange={set('deadline')} /></Field>
            </div>
          </div>
        </Card>
        <Card title="Requirements" action={<Button type="button" variant="secondary" onClick={() => setReqs([...reqs, ''])}>+ Add</Button>}>
          <div className="space-y-2">
            {reqs.map((r, i) => (
              <div key={i} className="flex gap-2">
                <input className="input" maxLength={500} placeholder={`Requirement ${i + 1}`} value={r} onChange={(e) => setReq(i, e.target.value)} />
                {reqs.length > 1 && <Button type="button" variant="ghost" aria-label="Remove requirement" onClick={() => setReqs(reqs.filter((_, j) => j !== i))}>✕</Button>}
              </div>
            ))}
          </div>
        </Card>
        <div className="flex gap-3">
          <Button type="submit" loading={busy}>{id ? 'Save changes' : 'Save as draft'}</Button>
          <Link to={id ? `/projects/${id}` : '/projects'}><Button type="button" variant="secondary">Cancel</Button></Link>
        </div>
      </form>
    </>
  )
}
