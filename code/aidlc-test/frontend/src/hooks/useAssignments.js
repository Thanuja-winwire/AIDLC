import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

/** Active delivery partners for the picker. Needs staff read access on GET /users (US-8). */
export function usePartners() {
  return useQuery({
    queryKey: ["users", "delivery_partner"],
    queryFn: async () => {
      const users = await api("/users?role=delivery_partner");
      return users.filter((u) => u.is_active !== false);
    },
  });
}

/** Assigns or reassigns a partner to the pickup or delivery task of an order (US-6). */
export function useAssignPartner(orderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, partnerId }) =>
      api(`/orders/${orderId}/assignments/${kind}`, { method: "PUT", body: { partner_id: partnerId } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["order", orderId] }),
  });
}
