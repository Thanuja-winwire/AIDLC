import { ParkingCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Button, Card, ErrorBanner, Field, Input } from '../components/ui'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(username.trim(), password)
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
          <h1>Welcome to ParkWise</h1>
          <p className="mt-1 text-slate-500">Sign in to manage parking</p>
        </div>
        <Card className="p-6">
          <form onSubmit={submit} className="space-y-4">
            {error && <ErrorBanner message={error} />}
            <Field label="Username">
              <Input data-testid="login-username" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus required />
            </Field>
            <Field label="Password">
              <Input data-testid="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Field>
            <Button type="submit" loading={busy} className="w-full" data-testid="login-submit">
              Sign in
            </Button>
          </form>
        </Card>
        <p className="mt-4 text-center text-slate-500">
          New customer?{' '}
          <Link to="/register" className="font-medium text-indigo-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
