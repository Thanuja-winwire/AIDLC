import { api, apiFetch, buildQuery } from '../../api/client.js'

export const getSummary = (params) => api.get(`/reports/summary${buildQuery(params)}`)
export const getBreakdown = (params) => api.get(`/reports/breakdown${buildQuery(params)}`)
export const getDashboard = () => api.get('/dashboard')

export async function downloadCsv(params) {
  const res = await apiFetch(`/reports/export${buildQuery(params)}`, { raw: true })
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'sales-report.csv'
  a.click()
  URL.revokeObjectURL(url)
}
