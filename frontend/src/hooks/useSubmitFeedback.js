import { useState } from 'react'
import { getToken } from '../api/client'

const GENERIC_ERROR = 'Something went wrong. Please try again.'

export default function useSubmitFeedback(orderId) {
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [error, setError] = useState(null)

  async function submit({ rating, comment }) {
    setStatus('loading')
    setError(null)
    try {
      const body = { rating }
      if (comment && comment.trim()) body.comment = comment.trim()
      const headers = { 'Content-Type': 'application/json' }
      const token = getToken()
      if (token) headers.Authorization = `Bearer ${token}`
      const res = await fetch(`/api/orders/${orderId}/feedback`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        const detail = data?.detail
        throw new Error(typeof detail === 'string' ? detail : GENERIC_ERROR)
      }
      setStatus('success')
      return data
    } catch (e) {
      setError(e instanceof TypeError ? GENERIC_ERROR : e.message)
      setStatus('error')
      return null
    }
  }

  return { submit, status, error }
}
