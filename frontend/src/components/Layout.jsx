import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { Button } from "./ui.jsx";

const NAV = {
  admin: [["/orders", "Orders"]],
  staff: [["/orders", "Orders"]],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const links = (user && NAV[user.role]) || [];
  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">🧺 Laundry</span>
        <nav className="nav" aria-label="Main">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "active" : "")}>
              {label}
            </NavLink>
          ))}
        </nav>
        {user && (
          <div className="user-box">
            <span>{user.name}</span>
            <Button variant="secondary" onClick={logout}>
              Log out
            </Button>
          </div>
        )}
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
