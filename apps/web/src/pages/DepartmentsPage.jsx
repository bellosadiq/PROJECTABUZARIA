import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Modal } from '../components/Modal.jsx'
import { DataTable } from '../components/DataTable.jsx'

const emptyForm = {
  code: '', name: '', faculty: '', description: '', isActive: true,
}

function DepartmentsPage() {
  const { token, user } = useAuth()

  const [departments,  setDepartments]  = useState([])
  const [search,       setSearch]       = useState('')
  const [isLoading,    setIsLoading]    = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error,        setError]        = useState('')
  const [notice,       setNotice]       = useState('')

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [createForm,   setCreateForm]   = useState(emptyForm)
  const [createErrors, setCreateErrors] = useState({})

  const [isEditOpen,   setIsEditOpen]   = useState(false)
  const [editingId,    setEditingId]    = useState(null)
  const [editForm,     setEditForm]     = useState(emptyForm)
  const [editErrors,   setEditErrors]   = useState({})

  const canManage = ['registry', 'admin'].includes(user?.role)

  useEffect(() => {
    async function load() {
      if (!token || !canManage) { setIsLoading(false); return }
      setIsLoading(true)
      try {
        const q = search ? `?search=${encodeURIComponent(search)}` : ''
        const p = await apiRequest(`/departments${q}`, { headers: getAuthHeaders(token) })
        setDepartments(p.departments)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [token, canManage, search])

  function openCreate() { setCreateForm(emptyForm); setCreateErrors({}); setIsCreateOpen(true) }
  function closeCreate() { setIsCreateOpen(false); setCreateErrors({}) }

  async function handleCreate(e) {
    e.preventDefault(); setCreateErrors({}); setIsSubmitting(true)
    try {
      const p = await apiRequest('/departments', { method: 'POST', headers: getAuthHeaders(token), body: JSON.stringify(createForm) })
      setDepartments((prev) => [...prev, p.department].sort((a, b) => a.name.localeCompare(b.name)))
      closeCreate(); setNotice('Department created successfully.')
    } catch (err) { if (err.details) setCreateErrors(err.details); else setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  function openEdit(dept) {
    setEditingId(dept.id); setEditErrors({})
    setEditForm({ code: dept.code, name: dept.name, faculty: dept.faculty, description: dept.description || '', isActive: dept.isActive })
    setIsEditOpen(true)
  }
  function closeEdit() { setIsEditOpen(false); setEditingId(null); setEditErrors({}) }

  async function handleUpdate(e) {
    e.preventDefault(); if (!editingId) return; setEditErrors({}); setIsSubmitting(true)
    try {
      const p = await apiRequest(`/departments/${editingId}`, { method: 'PUT', headers: getAuthHeaders(token), body: JSON.stringify(editForm) })
      setDepartments((prev) => prev.map((d) => (d.id === editingId ? p.department : d)))
      closeEdit(); setNotice('Department updated successfully.')
    } catch (err) { if (err.details) setEditErrors(err.details); else setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  if (!canManage) {
    return (
      <section className="rounded-[2rem] border border-sand-200 bg-white px-6 py-8 shadow-sm">
        <h2 className="font-display text-3xl font-bold text-ink-950">Departments are managed by registry and admin</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-ink-800">This page drives student enrolment and course assignment across the system.</p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-teal-500">Departments</p>
          <h2 className="mt-2 font-display text-4xl font-bold text-ink-950">Department directory</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-ink-800">
            Academic departments drive student enrolment and course assignment across the system.
          </p>
        </div>
        <button
          className="flex flex-shrink-0 items-center gap-2 rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-ink-800"
          onClick={openCreate} type="button"
        >
          <Plus size={16} strokeWidth={2.5} /> New department
        </button>
      </div>

      <div className="rounded-[1.5rem] border border-sand-200 bg-white px-5 py-4 shadow-sm">
        <input className={inputCls} onChange={(e) => setSearch(e.target.value)} placeholder="Search by code, name, or faculty…" value={search} />
      </div>

      {isLoading && <Banner message="Loading departments…" />}
      {error     && <Banner message={error}  tone="error"   onDismiss={() => setError('')} />}
      {notice    && <Banner message={notice} tone="success" onDismiss={() => setNotice('')} />}

      {!isLoading && !error && (
        <DataTable
          columns={[
            {
              key: 'code', header: 'Code', width: '100px', nowrap: true,
              render: (d) => <span className="font-bold text-ink-950">{d.code}</span>,
            },
            {
              header: 'Name',
              render: (d) => (
                <div>
                  <p className="font-semibold text-ink-950">{d.name}</p>
                  {d.description && <p className="mt-0.5 line-clamp-1 text-xs text-ink-800/50">{d.description}</p>}
                </div>
              ),
            },
            { key: 'faculty', header: 'Faculty' },
            {
              header: 'Status', width: '100px', nowrap: true,
              render: (d) => <StatusBadge active={d.isActive} />,
            },
            {
              header: '', width: '80px', align: 'right', nowrap: true,
              render: (d) => (
                <button
                  className="rounded-full border border-sand-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-900 transition hover:bg-sand-50"
                  onClick={() => openEdit(d)} type="button"
                >
                  Edit
                </button>
              ),
            },
          ]}
          data={departments}
          keyExtractor={(d) => d.id}
          emptyMessage="No departments yet. Use the button above to create your first one."
        />
      )}

      <Modal isOpen={isCreateOpen} onClose={closeCreate} title="New department">
        <DeptForm form={createForm} errors={createErrors} isSubmitting={isSubmitting} submitLabel="Create department" onChange={setCreateForm} onSubmit={handleCreate} onCancel={closeCreate} />
      </Modal>

      <Modal isOpen={isEditOpen} onClose={closeEdit} title="Edit department">
        <DeptForm form={editForm} errors={editErrors} isSubmitting={isSubmitting} submitLabel="Save changes" onChange={setEditForm} onSubmit={handleUpdate} onCancel={closeEdit} />
      </Modal>
    </section>
  )
}

function DeptForm({ form, errors, isSubmitting, submitLabel, onChange, onSubmit, onCancel }) {
  const set = (f, v) => onChange((p) => ({ ...p, [f]: v }))
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Code" error={errors.code}><input className={inputCls} value={form.code} onChange={(e) => set('code', e.target.value)} placeholder="e.g. CSC" /></Field>
        <Field label="Faculty" error={errors.faculty}><input className={inputCls} value={form.faculty} onChange={(e) => set('faculty', e.target.value)} placeholder="e.g. Science & Engineering" /></Field>
        <Field label="Name" error={errors.name} className="sm:col-span-2"><input className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Computer Science" /></Field>
        <Field label="Status" error={errors.isActive}>
          <select className={inputCls} value={String(form.isActive)} onChange={(e) => set('isActive', e.target.value === 'true')}>
            <option value="true">Active</option><option value="false">Inactive</option>
          </select>
        </Field>
      </div>
      <Field label="Description (optional)" error={errors.description}>
        <textarea className={`${inputCls} min-h-[80px] resize-none`} value={form.description || ''} onChange={(e) => set('description', e.target.value)} placeholder="Brief description…" />
      </Field>
      <FormActions isSubmitting={isSubmitting} submitLabel={submitLabel} onCancel={onCancel} />
    </form>
  )
}

function Field({ label, error, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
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

function StatusBadge({ active }) {
  return (
    <span className={['rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.14em]', active ? 'bg-teal-500/10 text-teal-700' : 'bg-sand-100 text-ink-800/50'].join(' ')}>
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

const inputCls = 'w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(16,121,128,0.1)]'

export { DepartmentsPage }
