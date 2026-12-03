import { createContext, useContext, useState } from "react";
import { getToken, setToken } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken());
  const value = {
    token,
    isAuthenticated: Boolean(token),
    login: (t) => {
      setToken(t);
      setTokenState(t);
    },
    logout: () => {
      setToken(null);
      setTokenState(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
