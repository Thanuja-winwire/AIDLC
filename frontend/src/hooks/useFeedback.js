import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

export function useFeedback() {
  return useQuery({ queryKey: ["feedback"], queryFn: () => api("/feedback") });
}
