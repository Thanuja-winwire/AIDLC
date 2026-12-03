import { createContext, useContext, useMemo, useState } from "react";
import { getToken, setToken } from "./api.js";

const AuthContext = createContext(null);

// Login belongs to another story; this holds whatever token is present (e.g. issued by that story's login).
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

export const useAuth = () => useContext(AuthContext);
