import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Mail, MessageSquare, Phone, StickyNote, Trash2, Users } from 'lucide-react'
import { Spinner, ErrorState, EmptyState, fmtDateTime } from '../../components/ui.jsx'
import { listInteractions, deleteInteraction } from './api.js'
import { useAuth } from '../auth/AuthContext.jsx'

const icons = { call: Phone, email: Mail, meeting: Users, note: StickyNote }

export default function Timeline({ target }) {
  const { user, isAdmin } = useAuth()
  const qc = useQueryClient()
  const key = ['interactions', target]
  const { data, isLoading, error } = useQuery({ queryKey: key, queryFn: () => listInteractions(target) })
  const del = useMutation({
    mutationFn: deleteInteraction,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['interactions'] }),
  })

  if (isLoading) return <Spinner />
  if (error) return <ErrorState error={error} />
  if (!data || data.length === 0) {
    return <EmptyState title="No interactions yet" message="Log a call, email, meeting or note to build the history." />
  }
  return (
    <ol className="space-y-3">
      {data.map((i) => {
        const Icon = icons[i.type] || MessageSquare
        return (
          <li key={i.id} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-card">
            <div className="h-fit rounded-full bg-brand-50 p-2 text-brand-600"><Icon className="h-4 w-4" /></div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium capitalize">{i.type}</p>
                <p className="text-xs text-slate-500">{fmtDateTime(i.occurred_at)}</p>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{i.summary}</p>
              <p className="mt-1 text-xs text-slate-400">by {i.author_name}</p>
            </div>
            {(isAdmin || user?.id === i.author_id) && (
              <button aria-label="Delete interaction" onClick={() => del.mutate(i.id)} className="h-fit rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
