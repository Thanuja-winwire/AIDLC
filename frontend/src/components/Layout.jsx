import { useAuth } from "../AuthContext.jsx";
import { Button } from "./ui.jsx";

export default function Layout({ children }) {
  const { user, signOut } = useAuth();
  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">🧺</span>
            <span>Laundry Management</span>
          </div>
          {user && (
            <div className="nav">
              <span className="role-pill">{user.role}</span>
              <Button variant="secondary" size="sm" onClick={signOut}>Sign out</Button>
            </div>
          )}
        </div>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
