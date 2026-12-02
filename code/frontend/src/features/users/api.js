import { api, buildQuery } from '../../api/client.js'

export const listUsers = (params) => api.get(`/users${buildQuery(params)}`)
export const createUser = (body) => api.post('/users', body)
export const updateUser = (id, body) => api.patch(`/users/${id}`, body)
