import { useState } from "react";
import { useChangeStatus } from "../hooks/useOrderManagement";

const FORWARD = ["Placed", "Picked Up", "In Process", "Ready", "Out for Delivery", "Delivered"];

/** Mirrors the backend rules: next forward status, or Cancelled, unless the order is finished. */
export function nextStatuses(current) {
  const i = FORWARD.indexOf(current);
  if (i === -1 || current === "Delivered") return [];
  return [FORWARD[i + 1], "Cancelled"];
}

export default function StatusControl({ orderId, status, allowedNext }) {
  const [note, setNote] = useState("");
  const change = useChangeStatus(orderId);
  const options = allowedNext ?? nextStatuses(status);

  function move(next) {
    change.mutate({ status: next, note: note.trim() }, { onSuccess: () => setNote("") });
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="status-title">
      <h2 id="status-title" className="text-lg font-semibold text-slate-900">
        Order status
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Current status: <span className="font-medium text-slate-800">{status}</span>
      </p>

      {options.length === 0 ? (
        <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
          This order is {status}, so its status can no longer change.
        </p>
      ) : (
        <>
          <label className="mt-4 block text-sm font-medium text-slate-700">
            Note <span className="font-normal text-slate-400">(optional)</span>
            <input
              type="text"
              maxLength={500}
              value={note}
              disabled={change.isPending}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Collected from the front desk"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:bg-slate-100"
            />
          </label>
          <div className="mt-4 flex flex-wrap gap-3">
            {options.map((next) => {
              const cancel = next === "Cancelled";
              return (
                <button
                  key={next}
                  type="button"
                  disabled={change.isPending}
                  onClick={() => move(next)}
                  className={
                    cancel
                      ? "rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                      : "rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60"
                  }
                >
                  {cancel ? "Cancel order" : `Mark as ${next}`}
                </button>
              );
            })}
          </div>
        </>
      )}

      {change.isError && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {change.error.message}
        </p>
      )}
    </section>
  );
}
