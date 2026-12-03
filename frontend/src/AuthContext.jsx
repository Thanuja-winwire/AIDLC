import React, { createContext, useContext, useState } from "react";
import { loadSession, saveSession } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const signIn = (next) => {
    saveSession(next);
    setSession(next);
  };
  const signOut = () => {
    saveSession(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, user: session?.user || null, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
