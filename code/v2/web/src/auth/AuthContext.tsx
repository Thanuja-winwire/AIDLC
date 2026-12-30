import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { errorMessage, setSessionExpiredHandler, tokenStore } from '../api/client';
import { authApi } from '../api/endpoints';
import type { User } from '../api/types';

interface AuthValue {
  user: User | null;
  loading: boolean;
  /** Why the user is back on the sign-in page, if there is something to say. */
  notice: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => tokenStore.get() !== null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      setNotice('Your session has ended. Please sign in again.');
    });
    if (tokenStore.get() === null) return;
    authApi
      .me()
      .then(setUser)
      .catch((error: unknown) => {
        // A 401 is already handled above; report anything else.
        if (tokenStore.get() !== null) setNotice(errorMessage(error));
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    tokenStore.clear();
    const result = await authApi.login(email, password);
    tokenStore.set(result.access_token);
    setNotice(null);
    setUser(result.user);
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setNotice(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, notice, login, logout }),
    [user, loading, notice, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
