import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client.js";

export const DEFAULT_QUERY = {
  category: "",
  date_from: "",
  date_to: "",
  sort_by: "date",
  order: "desc",
  page: 1,
  page_size: 20,
};

function toQueryString(query) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) params.set(key, String(value));
  });
  return params.toString();
}

/** Loads the signed-in user's expenses for the given filter/sort/page query. */
export function useExpenseList(initial = {}) {
  const [query, setQuery] = useState({ ...DEFAULT_QUERY, ...initial });
  const [data, setData] = useState({ items: [], total: 0, page: 1, page_size: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api(`/api/expenses?${toQueryString(query)}`)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load transactions");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  // Changing any filter or sort returns to the first page.
  const updateQuery = useCallback(
    (changes) => setQuery((q) => ({ ...q, ...changes, page: changes.page ?? 1 })),
    []
  );
  const clearFilters = useCallback(
    () => setQuery((q) => ({ ...DEFAULT_QUERY, page_size: q.page_size })),
    []
  );

  const hasFilters = Boolean(query.category || query.date_from || query.date_to);
  const totalPages = Math.max(1, Math.ceil(data.total / (data.page_size || 1)));

  return { query, data, loading, error, updateQuery, clearFilters, hasFilters, totalPages };
}
