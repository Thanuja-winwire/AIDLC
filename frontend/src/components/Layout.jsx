import { useAuth } from "../auth/AuthContext.jsx";
import Button from "./Button.jsx";

const ROLE_STYLES = {
  learner: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  instructor: "bg-sky-50 text-sky-700 ring-sky-200",
  admin: "bg-amber-50 text-amber-700 ring-amber-200",
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              M
            </span>
            <span className="text-base font-semibold tracking-tight">Meridian</span>
          </div>
          {user && (
            <div className="flex items-center gap-3">
              <p className="hidden text-sm font-medium sm:block" data-testid="user-name">
                {user.full_name}
              </p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${ROLE_STYLES[user.role] || ""}`}
                data-testid="user-role"
              >
                {user.role}
              </span>
              <Button variant="secondary" className="!py-1.5" onClick={logout} data-testid="sign-out">
                Sign out
              </Button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">{children}</main>
    </div>
  );
}
