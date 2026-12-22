import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { ApiError, setUnauthenticatedHandler } from '../api/client';
import type { User } from '../api/types';

interface AuthState {
  user: User | null;
  /** True until the existing session, if any, has been checked. */
  loading: boolean;
  /** Set when the session could not be checked at all, for example the server is down. */
  error: unknown;
  retry: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Applies saved changes to the signed-in user's own details. */
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setUnauthenticatedHandler(() => setUser(null));
    setLoading(true);
    setError(null);
    authApi
      .me()
      .then(({ user }) => active && setUser(user))
      .catch((reason) => {
        if (active && !(reason instanceof ApiError && reason.status === 401)) setError(reason);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  const login = useCallback(async (email: string, password: string) => {
    const { user } = await authApi.login({ email, password });
    setUser(user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { user } = await authApi.register({ name, email, password });
    setUser(user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (reason) {
      // An expired session is already signed out. Anything else leaves the session in place.
      if (!(reason instanceof ApiError && reason.status === 401)) throw reason;
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, error, retry, login, register, logout, updateUser: setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
