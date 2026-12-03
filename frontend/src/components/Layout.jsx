import { NavLink } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Layout({ children }) {
  const { isAuthenticated, signOut } = useAuth();
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            L
          </span>
          <span className="brand-name">Laundry Admin</span>
        </div>
        <nav className="nav" aria-label="Main">
          <NavLink to="/admin/catalog" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Service catalog
          </NavLink>
        </nav>
        {isAuthenticated && (
          <button type="button" className="btn btn-ghost" onClick={signOut}>
            Sign out
          </button>
        )}
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
