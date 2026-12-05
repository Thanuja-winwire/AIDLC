import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, tokenStore } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    if (!tokenStore.get()) { setReady(true); return }
    api.get('/api/auth/me')
      .then((u) => alive && setUser(u))
      .catch(() => tokenStore.clear())
      .finally(() => alive && setReady(true))
    const expired = () => setUser(null)
    window.addEventListener('auth:expired', expired)
    return () => { alive = false; window.removeEventListener('auth:expired', expired) }
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password })
    tokenStore.set(res.access_token)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async (payload) => {
    await api.post('/api/auth/register', payload)
    return login(payload.email, payload.password)
  }, [login])

  const logout = useCallback(() => { tokenStore.clear(); setUser(null) }, [])

  const value = useMemo(() => ({ user, ready, login, register, logout }), [user, ready, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
