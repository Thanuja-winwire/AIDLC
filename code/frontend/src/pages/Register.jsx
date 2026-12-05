import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button, ErrorBanner, Field } from '../components/ui'
import { AuthShell } from './Login'

const ROLES = [
  { value: 'client', title: 'Client', text: 'I want to hire' },
  { value: 'freelancer', title: 'Freelancer', text: 'I want to work' },
]

export default function Register() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', email: '', password: '', role: 'client' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await register(form)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Join as a Client or a Freelancer" footer={<>Already registered? <Link className="font-semibold text-brand-600 hover:underline" to="/login">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorBanner message={error} />
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
          {ROLES.map((r) => (
            <button type="button" key={r.value} role="radio" aria-checked={form.role === r.value} onClick={() => setForm({ ...form, role: r.value })}
              className={`rounded-lg border p-3 text-left transition ${form.role === r.value ? 'border-brand-600 bg-brand-50 ring-1 ring-brand-600' : 'border-slate-300 bg-white hover:bg-slate-50'}`}>
              <div className="text-sm font-semibold">{r.title}</div>
              <div className="text-xs text-slate-500">{r.text}</div>
            </button>
          ))}
        </div>
        <Field label="Full name"><input className="input" required maxLength={100} value={form.full_name} onChange={set('full_name')} /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} /></Field>
        <Field label="Password" hint="At least 8 characters"><input className="input" type="password" required minLength={8} value={form.password} onChange={set('password')} /></Field>
        <Button type="submit" loading={busy} className="w-full">Create account</Button>
      </form>
    </AuthShell>
  )
}
