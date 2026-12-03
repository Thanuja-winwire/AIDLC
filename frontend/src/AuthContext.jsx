import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, tokenStore } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  useEffect(() => {
    if (!tokenStore.get()) return;
    api("/auth/me")
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api("/auth/login", { method: "POST", body: { email, password } });
    tokenStore.set(data.access_token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // signIn/signOut/token/isAuthenticated keep the shape US-7 code was written against.
  const signIn = useCallback((token) => tokenStore.set(token), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        signIn,
        signOut: logout,
        token: tokenStore.get(),
        isAuthenticated: Boolean(user || tokenStore.get()),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export const homePathFor = (role) => {
  if (role === "admin") return "/admin/users";
  if (role === "staff") return "/staff/orders";
  return "/";
};
