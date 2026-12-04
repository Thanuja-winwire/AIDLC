import { FilterX } from "lucide-react";
import { Button } from "./ui.jsx";

const CATEGORIES = [
  "Food",
  "Transport",
  "Housing",
  "Utilities",
  "Entertainment",
  "Health",
  "Shopping",
  "Other",
];

const SORTS = [
  { value: "date:desc", label: "Newest first" },
  { value: "date:asc", label: "Oldest first" },
  { value: "amount:desc", label: "Amount: high to low" },
  { value: "amount:asc", label: "Amount: low to high" },
];

const control =
  "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30";

function Labeled({ id, label, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function Filters({ query, onChange, onClear, hasFilters }) {
  return (
    <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
      <Labeled id="filter-category" label="Category">
        <select
          id="filter-category"
          className={control}
          value={query.category}
          onChange={(e) => onChange({ category: e.target.value })}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Labeled>
      <Labeled id="filter-from" label="From">
        <input
          id="filter-from"
          type="date"
          className={control}
          value={query.date_from}
          max={query.date_to || undefined}
          onChange={(e) => onChange({ date_from: e.target.value })}
        />
      </Labeled>
      <Labeled id="filter-to" label="To">
        <input
          id="filter-to"
          type="date"
          className={control}
          value={query.date_to}
          min={query.date_from || undefined}
          onChange={(e) => onChange({ date_to: e.target.value })}
        />
      </Labeled>
      <Labeled id="filter-sort" label="Sort by">
        <select
          id="filter-sort"
          className={control}
          value={`${query.sort_by}:${query.order}`}
          onChange={(e) => {
            const [sort_by, order] = e.target.value.split(":");
            onChange({ sort_by, order });
          }}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </Labeled>
      <Button variant="secondary" onClick={onClear} disabled={!hasFilters}>
        <FilterX className="h-4 w-4" aria-hidden="true" />
        Clear filters
      </Button>
    </div>
  );
}
