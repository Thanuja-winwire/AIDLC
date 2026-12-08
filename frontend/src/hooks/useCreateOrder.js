import { useCallback, useState } from 'react'
import { apiRequest } from '../api/ordersApi.js'

export default function useCreateOrder() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const createOrder = useCallback(async (payload) => {
    setLoading(true)
    setError(null)
    try {
      return await apiRequest('/orders', { method: 'POST', body: payload })
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return { createOrder, loading, error }
}
