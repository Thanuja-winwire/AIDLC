import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearToken, getToken, setToken } from "../api/client";
import { authApi } from "../api/authApi.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me")
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const signIn = useCallback((t, nextUser) => {
    setToken(t);
    setTokenState(t);
    setUser(nextUser);
  }, []);

  const signOut = useCallback(() => {
    clearToken();
    setTokenState(null);
    setUser(null);
  }, []);

  // login(email, password) signs in through the API (US-1) and resolves to the user.
  // login(token) with no password keeps the earlier token-only call shape.
  const login = useCallback(
    async (emailOrToken, password) => {
      if (password === undefined) {
        signIn(emailOrToken, user);
        return user;
      }
      const { access_token, user: u } = await authApi.login({ email: emailOrToken, password });
      signIn(access_token, u);
      return u;
    },
    [signIn, user]
  );

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token),
      signIn,
      signOut,
      login,
      logout: signOut,
    }),
    [token, user, loading, signIn, signOut, login]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
