import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { api, onUnauthorized, session } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (session.token ? session.user : null));
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const logout = useCallback(() => {
    session.clear();
    setUser(null);
    queryClient.clear();
    navigate('/login', { replace: true });
  }, [navigate, queryClient]);

  useEffect(() => {
    onUnauthorized(logout);
  }, [logout]);

  const accept = (res) => {
    session.save(res.token, res.user);
    setUser(res.user);
    return res.user;
  };

  const login = async (email, password) => accept(await api.post('/auth/login', { email, password }));
  const register = async (name, email, password) => accept(await api.post('/auth/register', { name, email, password }));

  const value = useMemo(() => ({ user, login, register, logout }), [user, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
