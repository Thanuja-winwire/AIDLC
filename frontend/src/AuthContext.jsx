import { createContext, useContext, useMemo, useState } from "react";
import { getToken, setToken } from "./api.js";

const AuthContext = createContext(null);

// Minimal holder for the bearer token. Real login screens come from US-1 / US-14.
export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken());
  const value = useMemo(
    () => ({
      token,
      isAuthenticated: Boolean(token),
      signIn: (t) => {
        setToken(t);
        setTokenState(t);
      },
      signOut: () => {
        setToken(null);
        setTokenState(null);
      },
    }),
    [token]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
