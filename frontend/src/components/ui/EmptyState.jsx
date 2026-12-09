import { Inbox } from "lucide-react";

export default function EmptyState({ icon, title, message, description, action, children }) {
  const text = message || description;
  const extra = children || action;
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      {icon ? (
        <div className="mb-3 text-4xl" aria-hidden="true">
          {icon}
        </div>
      ) : (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <Inbox className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {extra && <div className="mt-5">{extra}</div>}
    </div>
  );
}
