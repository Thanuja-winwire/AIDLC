import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

/** Records a payment on an order (US-6). Refreshes the cached order afterwards. */
export function useRecordPayment(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payment) => api(`/orders/${orderId}/payments`, { method: "POST", body: payment }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["order", orderId] }),
  });
}
