import { createContext, useContext, useState } from 'react'

const AuthContext = createContext({ role: null, setSession: () => {} })

export function AuthProvider({ children }) {
  const [role, setRole] = useState(() => localStorage.getItem('role'))
  const setSession = (token, newRole) => {
    localStorage.setItem('token', token)
    localStorage.setItem('role', newRole)
    setRole(newRole)
  }
  return <AuthContext.Provider value={{ role, setSession }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
