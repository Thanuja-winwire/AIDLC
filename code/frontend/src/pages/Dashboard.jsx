import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useResource } from '../hooks/useResource'
import { money } from '../api/client'
import { Button, ErrorBanner, Loading, PageHeader, Stat } from '../components/ui'

const CARDS = {
  client: (d) => [['Draft projects', d.draft_projects, 'slate'], ['Open projects', d.open_projects, 'brand'], ['Pending proposals', d.pending_proposals, 'amber'], ['Active contracts', d.active_contracts, 'green'], ['Total paid', money(d.total_paid), 'green']],
  freelancer: (d) => [['Pending proposals', d.pending_proposals, 'amber'], ['Accepted proposals', d.accepted_proposals, 'brand'], ['Active contracts', d.active_contracts, 'green'], ['Total received', money(d.total_received), 'green']],
  admin: (d) => [['Users', d.total_users, 'brand'], ['Suspended', d.suspended_users, 'amber'], ['Projects', d.total_projects, 'slate'], ['Active contracts', d.active_contracts, 'green'], ['Total paid', money(d.total_paid), 'green']],
}

export default function Dashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useResource('/api/dashboard')
  const action = user.role === 'client'
    ? <Link to="/projects/new"><Button>+ New project</Button></Link>
    : user.role === 'freelancer' ? <Link to="/browse"><Button>Browse projects</Button></Link> : null

  return (
    <>
      <PageHeader title={`Hello, ${user.full_name.split(' ')[0]}`} subtitle="Here is what is happening on your account." action={action} />
      {loading && <Loading />}
      <ErrorBanner message={error} onRetry={reload} />
      {data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(CARDS[data.role] || (() => []))(data).map(([label, value, tone]) => <Stat key={label} label={label} value={value} tone={tone} />)}
        </div>
      )}
    </>
  )
}
