import { Link, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <Link to="/orders" className="flex items-center gap-2 text-lg font-semibold text-brand-700">
            <span aria-hidden="true">🧺</span> Laundry Service
          </Link>
          <nav className="text-sm font-medium text-slate-600">
            <Link to="/orders" className="rounded-md px-3 py-2 hover:bg-slate-100">
              My orders
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
