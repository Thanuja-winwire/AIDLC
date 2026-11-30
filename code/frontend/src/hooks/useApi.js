import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, qs } from '../api/client.js';

export const useProducts = () => useQuery({ queryKey: ['products'], queryFn: () => api.get('/products') });
export const useProduct = (id) => useQuery({ queryKey: ['product', id], queryFn: () => api.get(`/products/${id}`) });
export const useRequests = (filter) =>
  useQuery({ queryKey: ['requests', filter], queryFn: () => api.get(`/service-requests${qs(filter)}`) });
export const useRequest = (id) => useQuery({ queryKey: ['request', id], queryFn: () => api.get(`/service-requests/${id}`) });
export const useParts = (id) => useQuery({ queryKey: ['parts', id], queryFn: () => api.get(`/service-requests/${id}/parts`) });
export const useNotes = (id) => useQuery({ queryKey: ['notes', id], queryFn: () => api.get(`/service-requests/${id}/notes`) });
export const useProductHistory = (id) =>
  useQuery({ queryKey: ['history', 'product', id], queryFn: () => api.get(`/products/${id}/history`) });
export const useMyHistory = (enabled = true) =>
  useQuery({ queryKey: ['history', 'me'], queryFn: () => api.get('/history/me'), enabled });
export const useUsers = () => useQuery({ queryKey: ['users'], queryFn: () => api.get('/users') });
export const useTechnicians = (enabled = true) =>
  useQuery({ queryKey: ['technicians'], queryFn: () => api.get('/users/technicians'), enabled });

/** Mutation that invalidates the given query key prefixes on success. */
export function useApiMutation(fn, invalidate = []) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      invalidate.forEach((key) => qc.invalidateQueries({ queryKey: [key] }));
    },
  });
}

export const REQUEST_KEYS = ['requests', 'request', 'history', 'product', 'products', 'technicians'];
