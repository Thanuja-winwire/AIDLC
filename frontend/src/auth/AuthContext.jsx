import { createContext, useContext, useState } from 'react'
import { getToken, setToken } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken())
  const login = (t) => {
    setToken(t)
    setTokenState(t)
  }
  const logout = () => {
    setToken(null)
    setTokenState(null)
  }
  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
