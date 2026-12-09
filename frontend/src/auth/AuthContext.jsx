import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { clearToken, getToken, setToken } from "../api/client.js";

const AuthContext = createContext(null);

export const ROLES = ["learner", "instructor", "admin"];

/** Read the payload of a JWT without verifying it (the server verifies). */
export function parseToken(token) {
  if (!token) return null;
  try {
    const part = token.split(".")[1];
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(json);
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    if (!ROLES.includes(payload.role)) return null;
    return { id: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const user = useMemo(() => parseToken(token), [token]);

  const signIn = useCallback((newToken) => {
    setToken(newToken);
    setTokenState(newToken);
  }, []);

  const signOut = useCallback(() => {
    clearToken();
    setTokenState(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: Boolean(token),
      signIn,
      signOut,
      login: signIn,
      logout: signOut,
    }),
    [user, token, signIn, signOut]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
