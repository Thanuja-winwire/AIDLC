import { ParkingCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { Button, Card, ErrorBanner, Field, Input } from '../components/ui'

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', username: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.register({ ...form, username: form.username.trim(), full_name: form.full_name.trim() })
      await login(form.username.trim(), form.password)
      navigate('/occupancy', { replace: true })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-50 to-white p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 rounded-2xl bg-indigo-600 p-3 text-white shadow-lg shadow-indigo-600/20">
            <ParkingCircle className="h-7 w-7" />
          </span>
          <h1>Create your account</h1>
          <p className="mt-1 text-slate-500">Register your vehicles and reserve slots</p>
        </div>
        <Card className="p-6">
          <form onSubmit={submit} className="space-y-4">
            {error && <ErrorBanner message={error} />}
            <Field label="Full name">
              <Input data-testid="reg-name" value={form.full_name} onChange={set('full_name')} required maxLength={100} />
            </Field>
            <Field label="Username" hint="At least 3 characters">
              <Input data-testid="reg-username" value={form.username} onChange={set('username')} required minLength={3} maxLength={50} />
            </Field>
            <Field label="Password" hint="At least 8 characters">
              <Input data-testid="reg-password" type="password" value={form.password} onChange={set('password')} required minLength={8} />
            </Field>
            <Button type="submit" loading={busy} className="w-full" data-testid="reg-submit">
              Create account
            </Button>
          </form>
        </Card>
        <p className="mt-4 text-center text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
