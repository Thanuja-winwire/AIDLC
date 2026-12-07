import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { TOKEN_KEY } from "../api/client.js";

const AuthContext = createContext(null);

// Reads identity from the JWT the backend signs (claims: sub = user id, role).
// Login itself belongs to US-01; it is expected to call setToken().
function parseToken(token) {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return { id: Number(payload.sub), role: payload.role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => localStorage.getItem(TOKEN_KEY));
  const user = useMemo(() => parseToken(token), [token]);

  const setToken = useCallback((value) => {
    if (value) localStorage.setItem(TOKEN_KEY, value);
    else localStorage.removeItem(TOKEN_KEY);
    setTokenState(value || null);
  }, []);

  const logout = useCallback(() => setToken(null), [setToken]);

  const value = useMemo(() => ({ user, token, setToken, logout }), [user, token, setToken, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
