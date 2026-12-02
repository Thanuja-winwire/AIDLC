import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { getNotificationCount } from './api.js'

export default function NotificationBell() {
  const { data } = useQuery({ queryKey: ['notifications'], queryFn: getNotificationCount, refetchInterval: 60_000 })
  const count = data?.count || 0
  const overdue = (data?.overdue || 0) > 0
  return (
    <Link to="/reminders" aria-label={`Reminders, ${count} due`} className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100">
      <Bell className="h-5 w-5" />
      {count > 0 && (
        <span className={`absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white ${overdue ? 'bg-red-600' : 'bg-brand-600'}`}>
          {count}
        </span>
      )}
    </Link>
  )
}
