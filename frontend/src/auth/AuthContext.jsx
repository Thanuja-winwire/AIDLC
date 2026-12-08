import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken, setToken } from "../api/client";

const AuthContext = createContext({
  user: null,
  role: null,
  loading: false,
  login: async () => null,
  logout: () => {},
  setSession: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sessionRole, setSessionRole] = useState(() => localStorage.getItem("role"));
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me")
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api("/auth/login", { method: "POST", body: { email, password } });
    setToken(data.access_token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    localStorage.removeItem("role");
    setUser(null);
    setSessionRole(null);
  }, []);

  // Used by the US-7 services page/tests: store a token and role directly.
  const setSession = useCallback((token, newRole) => {
    setToken(token);
    localStorage.setItem("role", newRole);
    setSessionRole(newRole);
  }, []);

  const role = user?.role ?? sessionRole;
  const value = useMemo(
    () => ({ user, role, loading, login, logout, setSession }),
    [user, role, loading, login, logout, setSession],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
