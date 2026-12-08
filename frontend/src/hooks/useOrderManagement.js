import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

/** Staff order management calls (US-5). Each mutation refreshes the cached order. */
export function useChangeStatus(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ status, note }) =>
      api(`/orders/${orderId}/status`, { method: "POST", body: { status, note: note || null } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["order", orderId] }),
  });
}

export function useReschedule(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (slots) => api(`/orders/${orderId}/schedule`, { method: "PUT", body: slots }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["order", orderId] }),
  });
}

export function useCustomers(search = "") {
  const q = search.trim();
  return useQuery({
    queryKey: ["manage-customers", q],
    queryFn: () => api(`/manage/customers${q ? `?search=${encodeURIComponent(q)}` : ""}`),
  });
}

export function useRegisterCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (customer) => api("/manage/customers", { method: "POST", body: customer }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["manage-customers"] }),
  });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: (order) => api("/manage/orders", { method: "POST", body: order }),
  });
}
