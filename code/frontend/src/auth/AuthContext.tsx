import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as authApi from '../api/auth';
import { ApiError, errorMessage, setUnauthenticatedHandler } from '../api/client';
import type { User } from '../api/types';

type AuthState = {
  user: User | null;
  loading: boolean;
  /** Set when the sign-in check itself failed, for example the server is down. */
  loadError: string | null;
  sessionExpired: boolean;
  retry: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setUnauthenticatedHandler(() => {
      setUser((current) => {
        if (current) setSessionExpired(true);
        return null;
      });
    });
    return () => setUnauthenticatedHandler(null);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    authApi
      .currentUser()
      .then((found) => {
        if (active) setUser(found);
      })
      .catch((error: unknown) => {
        // Not being signed in is the normal starting point, not a failure.
        if (!active || (error instanceof ApiError && error.code === 'UNAUTHENTICATED')) return;
        setLoadError(errorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  const signIn = useCallback(async (email: string, password: string) => {
    setUser(await authApi.login(email, password));
    setSessionExpired(false);
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    setUser(await authApi.register(email, password));
    setSessionExpired(false);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // An already expired session counts as signed out.
      if (!(error instanceof ApiError && error.code === 'UNAUTHENTICATED')) throw error;
    }
    setUser(null);
    setSessionExpired(false);
  }, []);

  const value = useMemo(
    () => ({ user, loading, loadError, sessionExpired, retry, signIn, register, signOut }),
    [user, loading, loadError, sessionExpired, retry, signIn, register, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
