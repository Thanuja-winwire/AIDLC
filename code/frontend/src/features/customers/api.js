import { api, buildQuery } from '../../api/client.js'

export const listCustomers = (params) => api.get(`/customers${buildQuery(params)}`)
export const getCustomer = (id) => api.get(`/customers/${id}`)
export const createCustomer = (body) => api.post('/customers', body)
export const updateCustomer = (id, body) => api.patch(`/customers/${id}`, body)
export const setCustomerOwner = (id, owner_id) => api.patch(`/customers/${id}/owner`, { owner_id })
