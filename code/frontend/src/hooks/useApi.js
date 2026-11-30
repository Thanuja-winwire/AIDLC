import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';

function qs(params) {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v);
  });
  const s = p.toString();
  return s ? `?${s}` : '';
}

/* ---------- queries ---------- */

export const useProducts = (enabled = true) =>
  useQuery({ queryKey: ['products'], queryFn: () => api.get('/products'), enabled });

export const useProduct = (id) =>
  useQuery({ queryKey: ['product', id], queryFn: () => api.get(`/products/${id}`), enabled: Boolean(id) });

export const useProductHistory = (id, enabled = true) =>
  useQuery({ queryKey: ['history', id], queryFn: () => api.get(`/products/${id}/history`), enabled: Boolean(id) && enabled });

export const useRequests = (filter) =>
  useQuery({
    queryKey: ['requests', filter],
    queryFn: () => api.get(`/service-requests${qs(filter)}`),
    placeholderData: (prev) => prev,
  });

export const useRequest = (id) =>
  useQuery({ queryKey: ['request', id], queryFn: () => api.get(`/service-requests/${id}`), enabled: Boolean(id) });

export const useParts = (id) =>
  useQuery({ queryKey: ['parts', id], queryFn: () => api.get(`/service-requests/${id}/parts`), enabled: Boolean(id) });

export const useNotes = (id) =>
  useQuery({ queryKey: ['notes', id], queryFn: () => api.get(`/service-requests/${id}/notes`), enabled: Boolean(id) });

export const useTechnicians = (enabled = true) =>
  useQuery({ queryKey: ['technicians'], queryFn: () => api.get('/users/technicians'), enabled });

export const useUsers = () => useQuery({ queryKey: ['users'], queryFn: () => api.get('/users') });

/* ---------- mutations (all invalidate cached server state) ---------- */

function useInvalidatingMutation(fn) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries() });
}

export const useCreateProduct = () => useInvalidatingMutation((body) => api.post('/products', body));

export const useUpdateWarranty = () =>
  useInvalidatingMutation(({ id, warrantyMonths }) => api.put(`/products/${id}/warranty`, { warrantyMonths }));

export const useDeleteProduct = () => useInvalidatingMutation((id) => api.del(`/products/${id}`));

export const useCreateRequest = () => useInvalidatingMutation((body) => api.post('/service-requests', body));

/** mutate({ id, action: 'assign'|'schedule'|'start'|'complete'|'cancel', body }) */
export const useRequestAction = () =>
  useInvalidatingMutation(({ id, action, body }) => api.post(`/service-requests/${id}/${action}`, body));

export const useAddPart = () =>
  useInvalidatingMutation(({ requestId, ...body }) => api.post(`/service-requests/${requestId}/parts`, body));

export const useRemovePart = () =>
  useInvalidatingMutation(({ requestId, partId }) => api.del(`/service-requests/${requestId}/parts/${partId}`));

export const useAddNote = () =>
  useInvalidatingMutation(({ requestId, text }) => api.post(`/service-requests/${requestId}/notes`, { text }));

export const useCreateTechnician = () => useInvalidatingMutation((body) => api.post('/users', body));

export const useChangeRole = () => useInvalidatingMutation(({ id, role }) => api.put(`/users/${id}/role`, { role }));
