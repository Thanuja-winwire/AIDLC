import { api, buildQuery } from '../../api/client.js'

export const listLeads = (params) => api.get(`/leads${buildQuery(params)}`)
export const getLead = (id) => api.get(`/leads/${id}`)
export const createLead = (body) => api.post('/leads', body)
export const updateLead = (id, body) => api.patch(`/leads/${id}`, body)
export const setLeadOwner = (id, owner_id) => api.patch(`/leads/${id}/owner`, { owner_id })
export const convertLead = (id) => api.post(`/leads/${id}/convert`)
