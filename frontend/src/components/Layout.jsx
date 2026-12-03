import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { Button } from "./ui.jsx";

const NAV = {
  admin: [["/admin/overview", "Overview"]],
  staff: [["/staff/orders", "Orders"]],
  delivery_partner: [["/delivery/tasks", "Tasks"]],
  customer: [["/customer/orders", "My orders"]],
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const links = NAV[user?.role] || [];
  return (
    <div className="shell">
      <nav className="sidebar" aria-label="Main">
        <div className="brand">Laundry</div>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="main">
        <header className="topbar">
          <span>{user?.name}</span>
          <Button variant="secondary" onClick={logout}>Log out</Button>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
