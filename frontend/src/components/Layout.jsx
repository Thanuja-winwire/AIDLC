import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { Button } from "./ui.jsx";

const ROLE_LABELS = {
  admin: "Admin",
  staff: "Staff",
  delivery_partner: "Delivery Partner",
  customer: "Customer",
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) => (isActive ? "active" : "");

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">🧺</span>
          <span>Laundry Management</span>
        </div>
        <nav className="nav">
          {user?.role === "admin" && (
            <>
              <NavLink to="/admin/users" className={linkClass}>
                Users
              </NavLink>
              <NavLink to="/admin/slots" className={linkClass}>
                Time slots
              </NavLink>
            </>
          )}
        </nav>
        <div className="user-box">
          <div className="user-meta">
            <strong>{user?.name}</strong>
            <span className="muted">{ROLE_LABELS[user?.role] ?? user?.role}</span>
          </div>
          <Button variant="secondary" onClick={onLogout}>
            Sign out
          </Button>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
