import { api } from '../../api/client.js'

export const listStages = () => api.get('/pipeline/stages')
export const createStage = (body) => api.post('/pipeline/stages', body)
export const updateStage = (id, body) => api.patch(`/pipeline/stages/${id}`, body)
export const deleteStage = (id) => api.del(`/pipeline/stages/${id}`)
export const getBoard = () => api.get('/pipeline/board')
export const moveLead = (id, stage_id) => api.post(`/pipeline/leads/${id}/move`, { stage_id })
export const getHistory = (id) => api.get(`/pipeline/leads/${id}/history`)
