import { useEffect, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { DataTable } from '../components/DataTable.jsx'

/* ─── Action colour map ───────────────────────────────────────────────────── */
const actionTone = {
  'auth.login':                     'bg-sky-50 text-sky-700',
  'auth.logout':                    'bg-sand-100 text-ink-800',
  'result.approve':                 'bg-emerald-50 text-emerald-700',
  'result.verify':                  'bg-teal-50 text-teal-700',
  'result.reject':                  'bg-red-50 text-red-700',
  'result.submit':                  'bg-amber-50 text-amber-700',
  'result.save-draft':              'bg-sand-50 text-ink-800',
  'user.create':                    'bg-purple-50 text-purple-700',
  'user.update':                    'bg-purple-50 text-purple-700',
  'system-config.update':           'bg-orange-50 text-orange-700',
  'report.download.transcript':     'bg-blue-50 text-blue-700',
  'report.download.course-sheet':   'bg-blue-50 text-blue-700',
}

function ActionBadge({ action }) {
  const cls = actionTone[action] || 'bg-sand-50 text-ink-800'
  const label = action.split('.').slice(1).join(' ') || action
  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${cls}`}>
      {label}
    </span>
  )
}

/* ─── Expandable row for metadata ─────────────────────────────────────────── */
function MetadataCell({ metadata }) {
  const [open, setOpen] = useState(false)
  const hasData = metadata && Object.keys(metadata).length > 0
  if (!hasData) return <span className="text-ink-800/30">—</span>
  return (
    <div>
      <button
        className="flex items-center gap-1 text-xs font-semibold text-teal-600 transition hover:text-teal-700"
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        {open ? 'Hide' : 'Show'} details
      </button>
      {open && (
        <pre className="mt-2 overflow-x-auto rounded-xl bg-sand-50 px-3 py-2.5 text-[11px] leading-relaxed text-ink-900">
          {JSON.stringify(metadata, null, 2)}
        </pre>
      )}
    </div>
  )
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
function AuditLogsPage() {
  const { token, user } = useAuth()
  const [auditLogs,   setAuditLogs]   = useState([])
  const [search,      setSearch]      = useState('')
  const [action,      setAction]      = useState('')
  const [entityType,  setEntityType]  = useState('')
  const [isLoading,   setIsLoading]   = useState(true)
  const [error,       setError]       = useState('')

  useEffect(() => {
    async function load() {
      if (!token || user?.role !== 'admin') { setIsLoading(false); return }
      setIsLoading(true); setError('')
      try {
        const q = new URLSearchParams()
        if (search)     q.set('search',     search)
        if (action)     q.set('action',     action)
        if (entityType) q.set('entityType', entityType)
        const suffix = q.toString() ? `?${q}` : ''
        const p = await apiRequest(`/audit-logs${suffix}`, { headers: getAuthHeaders(token) })
        setAuditLogs(p.auditLogs)
      } catch (err) { setError(err.message) }
      finally { setIsLoading(false) }
    }
    load()
  }, [action, entityType, search, token, user?.role])

  if (user?.role !== 'admin') {
    return (
      <section className="rounded-[2rem] border border-sand-200 bg-white px-6 py-8 shadow-sm">
        <h2 className="font-display text-3xl font-bold text-ink-950">Audit logs are admin-only</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-ink-800">
          This view exposes the trail for approvals, account changes, config updates, logins, and PDF exports.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-teal-500">Audit Trail</p>
        <h2 className="mt-3 font-display text-4xl font-bold text-ink-950">Operational history</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-ink-800">
          Review high-risk actions across authentication, results, reporting, user management, and academic configuration.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <label className="rounded-[1.5rem] border border-sand-200 bg-white px-5 py-4 shadow-sm">
          <span className="text-sm font-semibold text-ink-900">Search trail</span>
          <input
            className="mt-3 w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Actor, description, or entity ID…"
            value={search}
          />
        </label>

        <label className="rounded-[1.5rem] border border-sand-200 bg-white px-5 py-4 shadow-sm">
          <span className="text-sm font-semibold text-ink-900">Action</span>
          <select
            className="mt-3 w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white"
            onChange={(e) => setAction(e.target.value)}
            value={action}
          >
            <option value="">All actions</option>
            <option value="auth.login">Login</option>
            <option value="auth.logout">Logout</option>
            <option value="result.save-draft">Save draft</option>
            <option value="result.submit">Submit results</option>
            <option value="result.verify">Verify result</option>
            <option value="result.approve">Approve result</option>
            <option value="result.reject">Reject result</option>
            <option value="user.create">Create user</option>
            <option value="user.update">Update user</option>
            <option value="system-config.update">Update config</option>
            <option value="report.download.transcript">Download transcript PDF</option>
            <option value="report.download.course-sheet">Download course sheet PDF</option>
          </select>
        </label>

        <label className="rounded-[1.5rem] border border-sand-200 bg-white px-5 py-4 shadow-sm">
          <span className="text-sm font-semibold text-ink-900">Entity type</span>
          <select
            className="mt-3 w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white"
            onChange={(e) => setEntityType(e.target.value)}
            value={entityType}
          >
            <option value="">All entity types</option>
            <option value="session">Session</option>
            <option value="result">Result</option>
            <option value="course-sheet">Course sheet</option>
            <option value="user">User</option>
            <option value="system-config">System config</option>
            <option value="report">Report</option>
          </select>
        </label>
      </div>

      {isLoading && <Panel message="Loading audit trail…" />}
      {error     && <Panel message={error} tone="error" />}

      {!isLoading && !error && (
        <DataTable
          columns={[
            {
              header: 'When', width: '160px', nowrap: true,
              render: (e) => (
                <span className="text-xs text-ink-800">
                  {new Date(e.createdAt).toLocaleString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  })}
                </span>
              ),
            },
            {
              header: 'Action', width: '150px', nowrap: true,
              render: (e) => <ActionBadge action={e.action} />,
            },
            {
              header: 'Description',
              render: (e) => <span className="text-ink-900">{e.description}</span>,
            },
            {
              header: 'Actor', width: '160px',
              render: (e) => (
                <div>
                  <p className="font-semibold text-ink-950">{e.actorName}</p>
                  <p className="mt-0.5 text-xs capitalize text-ink-800/50">{e.actorRole}</p>
                </div>
              ),
            },
            {
              header: 'Entity', width: '120px', nowrap: true,
              render: (e) => (
                <span className="rounded-full bg-sand-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-800">
                  {e.entityType}
                </span>
              ),
            },
            {
              header: 'Metadata', width: '160px',
              render: (e) => <MetadataCell metadata={e.metadata} />,
            },
          ]}
          data={auditLogs}
          keyExtractor={(e) => e.id}
          emptyMessage="No audit entries match the current filters."
        />
      )}
    </section>
  )
}

function Panel({ message, tone = 'default' }) {
  const cls = tone === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-sand-200 bg-white text-ink-800'
  return <div className={`rounded-[1.5rem] border px-5 py-4 text-sm shadow-sm ${cls}`}>{message}</div>
}

export { AuditLogsPage }
