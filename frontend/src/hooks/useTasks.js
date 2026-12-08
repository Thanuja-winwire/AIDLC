import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

const KEY = ["deliveries", "my"];

/** The signed-in delivery partner's own tasks (US-10). */
export function useMyTasks() {
  return useQuery({ queryKey: KEY, queryFn: () => api("/deliveries/my") });
}

/** Marks one task completed; the list is refreshed so the order status shown stays accurate. */
export function useCompleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId) => api(`/deliveries/${taskId}/complete`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
