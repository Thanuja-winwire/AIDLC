import { useState } from "react";
import { useRecordPayment } from "../hooks/usePayments";

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" },
];

const STATUS_STYLES = {
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "Partially Paid": "bg-amber-50 text-amber-700 ring-amber-200",
  Unpaid: "bg-slate-100 text-slate-600 ring-slate-200",
};

const inputClass =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:cursor-not-allowed disabled:bg-slate-100";

export default function PaymentForm({ orderId, disabled = false }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [validation, setValidation] = useState("");
  const [result, setResult] = useState(null);
  const record = useRecordPayment(orderId);

  function submit(e) {
    e.preventDefault();
    const value = Number(amount);
    if (!amount || Number.isNaN(value) || value <= 0) {
      setValidation("Enter an amount greater than 0.");
      return;
    }
    setValidation("");
    record.mutate(
      { amount: value, method, reference: reference.trim() || null },
      {
        onSuccess: (data) => {
          setResult(data);
          setAmount("");
          setReference("");
        },
      },
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="payment-title">
      <h2 id="payment-title" className="text-lg font-semibold text-slate-900">
        Record payment
      </h2>
      <p className="mt-1 text-sm text-slate-500">Log money received for this order.</p>

      {disabled && (
        <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600">
          {"Payments cannot be recorded on a cancelled order."}
        </p>
      )}

      <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Amount
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              className={inputClass}
              value={amount}
              disabled={disabled || record.isPending}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Method
            <select
              className={inputClass}
              value={method}
              disabled={disabled || record.isPending}
              onChange={(e) => setMethod(e.target.value)}
            >
              {METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Reference <span className="font-normal text-slate-400">(optional)</span>
          <input
            type="text"
            className={inputClass}
            value={reference}
            maxLength={100}
            disabled={disabled || record.isPending}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Transaction ID or receipt no."
          />
        </label>

        {validation && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {validation}
          </p>
        )}
        {record.isError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {record.error.message}
          </p>
        )}

        <button
          type="submit"
          disabled={disabled || record.isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {record.isPending && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
          )}
          {record.isPending ? "Recording…" : "Record payment"}
        </button>
      </form>

      {result && (
        <div role="status" className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <p className="font-medium text-emerald-800">Payment recorded.</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-slate-700">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[result.payment_status]}`}
            >
              {result.payment_status}
            </span>
            <span>Paid: {result.amount_paid.toFixed(2)}</span>
            <span>Balance: {result.balance.toFixed(2)}</span>
          </div>
        </div>
      )}
    </section>
  );
}
