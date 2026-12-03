import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { tokenStore } from "./api.js";

const AuthContext = createContext(null);

// Reads the role from the JWT payload for UI gating only; the backend enforces access.
function decode(token) {
  if (!token) return null;
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(part));
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return { id: Number(payload.sub), role: payload.role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStore.get());
  const user = useMemo(() => decode(token), [token]);

  const signIn = useCallback((t) => {
    tokenStore.set(t);
    setToken(t);
  }, []);
  const signOut = useCallback(() => {
    tokenStore.clear();
    setToken(null);
  }, []);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
