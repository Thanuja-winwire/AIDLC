import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { Button } from "./ui.jsx";

export default function Layout({ children }) {
  const { user, signOut } = useAuth();
  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">🧺 Laundry</span>
        <nav className="nav">
          {(user?.role === "staff" || user?.role === "admin") && (
            <NavLink to="/feedback">Feedback</NavLink>
          )}
          {user && <span className="user-chip">{user.name} · {user.role}</span>}
          {user && (
            <Button variant="secondary" onClick={signOut}>
              Sign out
            </Button>
          )}
        </nav>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
