import { useEffect, useState } from 'react'
import { Plus, Users, GraduationCap, BookOpen, ClipboardCheck, ShieldCheck } from 'lucide-react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Modal } from '../components/Modal.jsx'
import { DataTable } from '../components/DataTable.jsx'

const emptyUserForm = {
  fullName: '', username: '', email: '', role: 'lecturer', password: '', isActive: true,
}

/* Role tabs — "all" fetches with excludeRole=student, specific tabs add role filter */
const ROLE_TABS = [
  { key: 'all',      label: 'All staff',  icon: Users,          roleParam: null },
  { key: 'lecturer', label: 'Lecturers',  icon: BookOpen,       roleParam: 'lecturer' },
  { key: 'hod',      label: 'HOD',        icon: GraduationCap,  roleParam: 'hod' },
  { key: 'registry', label: 'Registry',   icon: ClipboardCheck, roleParam: 'registry' },
  { key: 'admin',    label: 'Admins',     icon: ShieldCheck,    roleParam: 'admin' },
]

function UsersPage() {
  const { token, user } = useAuth()

  const [users,        setUsers]        = useState([])
  const [search,       setSearch]       = useState('')
  const [activeTab,    setActiveTab]    = useState('all')
  const [isLoading,    setIsLoading]    = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error,        setError]        = useState('')
  const [notice,       setNotice]       = useState('')

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [createForm,   setCreateForm]   = useState(emptyUserForm)
  const [createErrors, setCreateErrors] = useState({})

  const [isEditOpen,   setIsEditOpen]   = useState(false)
  const [editingId,    setEditingId]    = useState(null)
  const [editForm,     setEditForm]     = useState(emptyUserForm)
  const [editErrors,   setEditErrors]   = useState({})

  /* ── Load ── */
  useEffect(() => {
    async function load() {
      if (!token || user?.role !== 'admin') { setIsLoading(false); return }
      setIsLoading(true); setError('')
      try {
        const q = new URLSearchParams({ excludeRole: 'student' })
        if (search) q.set('search', search)

        const tab = ROLE_TABS.find((t) => t.key === activeTab)
        if (tab?.roleParam) q.set('role', tab.roleParam)

        const p = await apiRequest(`/users?${q}`, { headers: getAuthHeaders(token) })
        setUsers(p.users)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [search, activeTab, token, user?.role])

  /* ── Access guard ── */
  if (user?.role !== 'admin') {
    return (
      <section className="rounded-[2rem] border border-sand-200 bg-white px-6 py-8 shadow-sm">
        <h2 className="font-display text-3xl font-bold text-ink-950">User management is admin-only</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-ink-800">Sign in as an admin to create staff accounts, update roles, or deactivate access.</p>
      </section>
    )
  }

  /* ── Create ── */
  function openCreate() {
    /* Pre-select the role matching the active tab so the form is ready to go */
    const tab = ROLE_TABS.find((t) => t.key === activeTab)
    setCreateForm({ ...emptyUserForm, role: tab?.roleParam ?? 'lecturer' })
    setCreateErrors({})
    setIsCreateOpen(true)
  }
  function closeCreate() { setIsCreateOpen(false); setCreateErrors({}) }

  async function handleCreate(e) {
    e.preventDefault(); setCreateErrors({}); setIsSubmitting(true)
    try {
      const p = await apiRequest('/users', { method: 'POST', headers: getAuthHeaders(token), body: JSON.stringify(createForm) })
      setUsers((prev) => [...prev, p.user].sort((a, b) => a.fullName.localeCompare(b.fullName)))
      closeCreate(); setNotice('Staff account created successfully.')
    } catch (err) { if (err.details) setCreateErrors(err.details); else setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  /* ── Edit ── */
  function openEdit(target) {
    setEditingId(target.id); setEditErrors({})
    setEditForm({ fullName: target.fullName || '', username: target.username || '', email: target.email || '', role: target.role || 'lecturer', password: '', isActive: Boolean(target.isActive) })
    setIsEditOpen(true)
  }
  function closeEdit() { setIsEditOpen(false); setEditingId(null); setEditErrors({}) }

  async function handleUpdate(e) {
    e.preventDefault(); if (!editingId) return; setEditErrors({}); setIsSubmitting(true)
    try {
      const p = await apiRequest(`/users/${editingId}`, { method: 'PUT', headers: getAuthHeaders(token), body: JSON.stringify(editForm) })
      setUsers((prev) => prev.map((u) => (u.id === editingId ? p.user : u)))
      closeEdit(); setNotice('Staff account updated successfully.')
    } catch (err) { if (err.details) setEditErrors(err.details); else setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  /* ── Derived counts label ── */
  const activeTabLabel = ROLE_TABS.find((t) => t.key === activeTab)?.label ?? 'Staff'

  /* ── Render ── */
  return (
    <section className="space-y-6">

      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-teal-500">Administration</p>
          <h2 className="mt-2 font-display text-4xl font-bold text-ink-950">Staff accounts</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-ink-800">
            Manage lecturers, HODs, registry staff, and admins. Use the tabs to filter by role.
          </p>
        </div>
        <button
          className="flex flex-shrink-0 items-center gap-2 rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-ink-800"
          onClick={openCreate} type="button"
        >
          <Plus size={16} strokeWidth={2.5} />
          {activeTab === 'all' ? 'New account' : `New ${ROLE_TABS.find((t) => t.key === activeTab)?.label.replace(/s$/, '').toLowerCase()}`}
        </button>
      </div>

      {/* Role tabs */}
      <div className="flex flex-wrap gap-2">
        {ROLE_TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setSearch('') }}
              type="button"
              className={[
                'flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition',
                isActive
                  ? 'border-ink-950 bg-ink-950 text-white shadow-md'
                  : 'border-sand-200 bg-white text-ink-800 hover:border-ink-800 hover:text-ink-950',
              ].join(' ')}
            >
              <Icon size={14} strokeWidth={isActive ? 2.5 : 2} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Search */}
      <div className="rounded-[1.5rem] border border-sand-200 bg-white px-5 py-4 shadow-sm">
        <input
          className={inputCls}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${activeTabLabel.toLowerCase()} by name, username, or email…`}
          value={search}
        />
      </div>

      {/* Notices */}
      {isLoading && <Banner message={`Loading ${activeTabLabel.toLowerCase()}…`} />}
      {error     && <Banner message={error}  tone="error"   onDismiss={() => setError('')} />}
      {notice    && <Banner message={notice} tone="success" onDismiss={() => setNotice('')} />}

      {/* Table */}
      {!isLoading && !error && (
        users.length === 0 ? (
          <div className="overflow-hidden rounded-[1.75rem] border border-sand-200 bg-white shadow-sm">
            <EmptyState tab={activeTab} onAdd={openCreate} />
          </div>
        ) : (
          <DataTable
            columns={[
              {
                header: 'Name',
                render: (u) => (
                  <div>
                    <p className="font-semibold text-ink-950">{u.fullName}</p>
                    <p className="mt-0.5 text-xs text-ink-800/50">{u.email}</p>
                  </div>
                ),
              },
              { key: 'username', header: 'Username', nowrap: true },
              {
                header: 'Role', width: '130px',
                render: (u) => <RoleBadge role={u.role} />,
              },
              {
                header: 'Status', width: '100px', nowrap: true,
                render: (u) => <StatusBadge active={u.isActive} />,
              },
              {
                header: '', width: '80px', align: 'right', nowrap: true,
                render: (u) => (
                  <button
                    className="rounded-full border border-sand-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-900 transition hover:bg-sand-50"
                    onClick={() => openEdit(u)} type="button"
                  >
                    Edit
                  </button>
                ),
              },
            ]}
            data={users}
            keyExtractor={(u) => u.id}
          />
        )
      )}

      {/* Create modal */}
      <Modal isOpen={isCreateOpen} onClose={closeCreate} title="New staff account">
        <UserForm form={createForm} errors={createErrors} isSubmitting={isSubmitting} submitLabel="Create account" onChange={setCreateForm} onSubmit={handleCreate} onCancel={closeCreate} />
      </Modal>

      {/* Edit modal */}
      <Modal isOpen={isEditOpen} onClose={closeEdit} title="Edit staff account">
        <UserForm form={editForm} errors={editErrors} isSubmitting={isSubmitting} submitLabel="Save changes" onChange={setEditForm} onSubmit={handleUpdate} onCancel={closeEdit} />
      </Modal>
    </section>
  )
}

/* ─── Empty state ─────────────────────────────────────────────────────────── */

const emptyMessages = {
  all:      { heading: 'No staff accounts yet',        sub: 'Create your first staff account to get started.' },
  lecturer: { heading: 'No lecturers yet',             sub: 'Add lecturers here so they can be assigned to courses.' },
  hod:      { heading: 'No heads of department yet',   sub: 'HODs verify result batches before registry approval.' },
  registry: { heading: 'No registry staff yet',        sub: 'Registry staff give final approval to departmental results.' },
  admin:    { heading: 'No other admins yet',           sub: 'Add additional admin accounts for platform oversight.' },
}

function EmptyState({ tab, onAdd }) {
  const msg = emptyMessages[tab] || emptyMessages.all
  return (
    <div className="px-5 py-12 text-center">
      <p className="font-display text-base font-semibold text-ink-950">{msg.heading}</p>
      <p className="mt-1 text-sm text-ink-800/55">{msg.sub}</p>
      <button
        className="mt-5 rounded-full bg-ink-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800"
        onClick={onAdd} type="button"
      >
        <Plus size={14} className="mr-1.5 inline" strokeWidth={2.5} />
        Create account
      </button>
    </div>
  )
}

/* ─── User form ───────────────────────────────────────────────────────────── */

function UserForm({ form, errors, isSubmitting, submitLabel, onChange, onSubmit, onCancel }) {
  const set = (f, v) => onChange((p) => ({ ...p, [f]: v }))

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.fullName}>
          <input className={inputCls} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} />
        </Field>
        <Field label="Username" error={errors.username}>
          <input className={inputCls} value={form.username} onChange={(e) => set('username', e.target.value)} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input className={inputCls} type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </Field>
        <Field label="Role" error={errors.role}>
          <select className={inputCls} value={form.role} onChange={(e) => set('role', e.target.value)}>
            <option value="lecturer">Lecturer</option>
            <option value="hod">Head of Department</option>
            <option value="registry">Registry</option>
            <option value="admin">Admin</option>
          </select>
        </Field>
        <Field label="Password" error={errors.password}>
          <input className={inputCls} type="password" placeholder="Leave blank to keep unchanged" value={form.password} onChange={(e) => set('password', e.target.value)} />
        </Field>
        <Field label="Status" error={errors.isActive}>
          <select className={inputCls} value={String(form.isActive)} onChange={(e) => set('isActive', e.target.value === 'true')}>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </Field>
      </div>
      <FormActions isSubmitting={isSubmitting} submitLabel={submitLabel} onCancel={onCancel} />
    </form>
  )
}

/* ─── Shared helpers ──────────────────────────────────────────────────────── */

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink-900">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm text-red-600">{error}</span>}
    </label>
  )
}

function FormActions({ isSubmitting, submitLabel, onCancel }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <button className="rounded-full bg-ink-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting} type="submit">
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
      <button className="rounded-full border border-sand-200 px-5 py-2.5 text-sm font-semibold text-ink-800 transition hover:bg-sand-50" onClick={onCancel} type="button">Cancel</button>
    </div>
  )
}

function Banner({ message, tone = 'neutral', onDismiss }) {
  const cls = { neutral: 'border-sand-200 bg-white text-ink-800', error: 'border-red-200 bg-red-50 text-red-700', success: 'border-emerald-200 bg-emerald-50 text-emerald-700' }[tone]
  return (
    <div className={`flex items-center justify-between rounded-2xl border px-5 py-3.5 text-sm ${cls}`}>
      <span>{message}</span>
      {onDismiss && <button className="ml-4 font-bold opacity-50 transition hover:opacity-100" onClick={onDismiss} type="button">✕</button>}
    </div>
  )
}

const roleLabelMap = {
  lecturer: 'Lecturer',
  hod:      'Head of Dept.',
  registry: 'Registry',
  admin:    'Admin',
}

const roleColourMap = {
  lecturer: 'bg-teal-500/10 text-teal-700',
  hod:      'bg-purple-500/10 text-purple-700',
  registry: 'bg-blue-500/10 text-blue-700',
  admin:    'bg-ink-950/8 text-ink-800',
}

function RoleBadge({ role }) {
  return (
    <span className={['rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em]', roleColourMap[role] ?? 'bg-sand-100 text-ink-800'].join(' ')}>
      {roleLabelMap[role] ?? role}
    </span>
  )
}

function StatusBadge({ active }) {
  return (
    <span className={['rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em]', active ? 'bg-teal-500/10 text-teal-700' : 'bg-sand-100 text-ink-800/50'].join(' ')}>
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

const inputCls = 'w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(16,121,128,0.1)]'

export { UsersPage }
