import { api, buildQuery } from '../../api/client.js'

export const listInteractions = (params) => api.get(`/interactions${buildQuery(params)}`)
export const createInteraction = (body) => api.post('/interactions', body)
export const deleteInteraction = (id) => api.del(`/interactions/${id}`)
