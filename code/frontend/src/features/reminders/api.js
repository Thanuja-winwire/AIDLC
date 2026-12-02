import { api, buildQuery } from '../../api/client.js'

export const listReminders = (params) => api.get(`/reminders${buildQuery(params)}`)
export const createReminder = (body) => api.post('/reminders', body)
export const updateReminder = (id, body) => api.patch(`/reminders/${id}`, body)
export const completeReminder = (id) => api.post(`/reminders/${id}/complete`)
export const deleteReminder = (id) => api.del(`/reminders/${id}`)
export const getNotificationCount = () => api.get('/notifications/count')
