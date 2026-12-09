import { useState } from 'react'
import useSubmitFeedback from '../hooks/useSubmitFeedback'

function Star({ filled }) {
  return (
    <svg viewBox="0 0 20 20" className="h-8 w-8" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8L10 1.5z" strokeLinejoin="round" />
    </svg>
  )
}

export default function FeedbackForm({ orderId, onSubmitted }) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const { submit, status, error } = useSubmitFeedback(orderId)

  if (status === 'success') {
    return (
      <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <p className="text-lg font-semibold text-emerald-800">Thanks, feedback received</p>
        <p className="mt-1 text-sm text-emerald-700">Your rating helps us improve.</p>
      </div>
    )
  }

  const loading = status === 'loading'

  async function handleSubmit(e) {
    e.preventDefault()
    if (!rating) return
    const result = await submit({ rating, comment })
    if (result && onSubmitted) onSubmitted(result)
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">How was your order?</h2>

      <div role="radiogroup" tabIndex={-1} aria-label="Rating" className="mt-4 flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            disabled={loading}
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            className={`rounded p-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 ${
              n <= (hover || rating) ? 'text-amber-400' : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <Star filled={n <= (hover || rating)} />
          </button>
        ))}
      </div>

      <label htmlFor="feedback-comment" className="mt-5 block text-sm font-medium text-slate-700">
        Comment <span className="font-normal text-slate-400">(optional)</span>
      </label>
      <textarea
        id="feedback-comment"
        rows={4}
        maxLength={2000}
        value={comment}
        disabled={loading}
        onChange={(e) => setComment(e.target.value)}
        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:bg-slate-50"
        placeholder="Tell us what went well or what could be better"
      />

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!rating || loading}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
        {loading ? 'Submitting…' : 'Submit feedback'}
      </button>
    </form>
  )
}
