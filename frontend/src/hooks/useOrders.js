import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";

function useFetch(path) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api(path));
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}

export const useOrders = () => useFetch("/orders");
export const useOrder = (id) => useFetch(`/orders/${id}`);
export const usePayments = (id) => useFetch(`/orders/${id}/payments`);

export function useCancelOrder(id) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState(null);

  const cancel = useCallback(async () => {
    setCancelling(true);
    setError(null);
    try {
      return await api(`/orders/${id}/cancel`, { method: "POST" });
    } catch (e) {
      setError(e);
      return null;
    } finally {
      setCancelling(false);
    }
  }, [id]);

  return { cancel, cancelling, error };
}
