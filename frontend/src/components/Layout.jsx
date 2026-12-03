export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <span className="brand">
          <span className="brand-mark" aria-hidden="true">🫧</span> Laundry Management
        </span>
        <span className="topbar-role">Staff</span>
      </header>
      <main className="content">{children}</main>
    </div>
  );
}
