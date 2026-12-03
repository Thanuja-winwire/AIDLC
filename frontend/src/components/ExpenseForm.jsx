import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import { ApiError, api } from "../api/client.js";
import { todayISO } from "../utils/format.js";
import { Button, ErrorBanner, Field, inputClass } from "./ui.jsx";

const FALLBACK_CATEGORIES = [];

export function validate(values) {
  const errors = {};
  const amount = Number(values.amount);
  if (values.amount === "" || !Number.isFinite(amount)) {
    errors.amount = "Enter an amount";
  } else if (amount <= 0) {
    errors.amount = "Amount must be greater than zero";
  }
  if (!values.date) errors.date = "Date is required";
  if (!values.category) errors.category = "Choose a category";
  return errors;
}

export default function ExpenseForm({ categories = FALLBACK_CATEGORIES, onSaved, onCancel }) {
  const [values, setValues] = useState({
    amount: "",
    category: "",
    date: todayISO(),
    note: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!values.category && categories.length > 0) {
      setValues((v) => ({ ...v, category: categories[0] }));
    }
  }, [categories, values.category]);

  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const saved = await api.createExpense({
        amount: values.amount,
        category: values.category,
        date: values.date,
        note: values.note.trim() || null,
      });
      onSaved?.(saved);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save the expense. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-label="Add expense">
      <ErrorBanner message={formError} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Amount" htmlFor="expense-amount" error={errors.amount}>
          <input
            id="expense-amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            placeholder="0.00"
            value={values.amount}
            onChange={set("amount")}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? "expense-amount-error" : undefined}
            className={inputClass(errors.amount)}
          />
        </Field>
        <Field label="Date" htmlFor="expense-date" error={errors.date}>
          <input
            id="expense-date"
            type="date"
            value={values.date}
            onChange={set("date")}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? "expense-date-error" : undefined}
            className={inputClass(errors.date)}
          />
        </Field>
      </div>
      <Field label="Category" htmlFor="expense-category" error={errors.category}>
        <select
          id="expense-category"
          value={values.category}
          onChange={set("category")}
          aria-invalid={Boolean(errors.category)}
          className={inputClass(errors.category)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Note (optional)" htmlFor="expense-note">
        <input
          id="expense-note"
          type="text"
          maxLength={500}
          placeholder="What was this for?"
          value={values.note}
          onChange={set("note")}
          className={inputClass(false)}
        />
      </Field>
      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {submitting ? "Saving…" : "Save expense"}
        </Button>
      </div>
    </form>
  );
}
