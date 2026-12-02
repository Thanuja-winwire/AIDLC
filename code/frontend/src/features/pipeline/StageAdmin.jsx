import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge, Button, ErrorState, Field, Modal, Spinner } from '../../components/ui.jsx'
import { createStage, deleteStage, listStages, updateStage } from './api.js'

export default function StageAdmin({ onClose }) {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['stages'], queryFn: listStages })
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const refresh = () => { qc.invalidateQueries({ queryKey: ['stages'] }); qc.invalidateQueries({ queryKey: ['board'] }) }
  const onError = (e) => setError(e.message)

  const add = useMutation({ mutationFn: () => createStage({ name: name.trim() }), onSuccess: () => { setName(''); setError(''); refresh() }, onError })
  const save = useMutation({
    mutationFn: ({ id, ...body }) => updateStage(id, body),
    onSuccess: () => { setEditing(null); setError(''); refresh() }, onError,
  })
  const del = useMutation({ mutationFn: deleteStage, onSuccess: () => { setError(''); refresh() }, onError })

  const move = (s, dir) => {
    const list = data
    const idx = list.findIndex((x) => x.id === s.id)
    const other = list[idx + dir]
    if (!other) return
    save.mutate({ id: s.id, position: other.position })
  }

  return (
    <Modal title="Manage pipeline stages" onClose={onClose}>
      {isLoading ? <Spinner /> : (
        <div className="space-y-4">
          <ul className="space-y-2">
            {data.map((s, i) => (
              <li key={s.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2">
                {editing?.id === s.id ? (
                  <>
                    <input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                    <Button onClick={() => save.mutate({ id: s.id, name: editing.name })}>Save</Button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-sm font-medium">{s.name}</span>
                    {s.is_won && <Badge color="green">Won</Badge>}
                    {s.is_lost && <Badge color="red">Lost</Badge>}
                    <button aria-label="Move up" disabled={i === 0} onClick={() => move(s, -1)} className="px-1 text-slate-500 disabled:opacity-30">↑</button>
                    <button aria-label="Move down" disabled={i === data.length - 1} onClick={() => move(s, 1)} className="px-1 text-slate-500 disabled:opacity-30">↓</button>
                    <button aria-label="Rename stage" onClick={() => setEditing({ id: s.id, name: s.name })} className="rounded p-1 text-slate-400 hover:bg-slate-100"><Pencil className="h-4 w-4" /></button>
                    <button aria-label="Delete stage" onClick={() => del.mutate(s.id)} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </>
                )}
              </li>
            ))}
          </ul>
          <Field label="New stage">
            <div className="flex gap-2">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Stage name" />
              <Button disabled={!name.trim() || add.isPending} onClick={() => add.mutate()}><Plus className="h-4 w-4" />Add</Button>
            </div>
          </Field>
          {error && <ErrorState error={{ message: error }} />}
        </div>
      )}
    </Modal>
  )
}
