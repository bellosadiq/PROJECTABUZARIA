import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Modal } from '../components/Modal.jsx'
import { DataTable } from '../components/DataTable.jsx'

const emptyCreateForm = {
  password: '', email: '', fullName: '', program: '', departmentId: '',
  level: '100', admissionYear: String(new Date().getFullYear()),
  phoneNumber: '', address: '', dateOfBirth: '', gender: '',
}

const emptyEditForm = {
  fullName: '', email: '', program: '', departmentId: '',
  level: '100', admissionYear: String(new Date().getFullYear()),
  phoneNumber: '', address: '', dateOfBirth: '', gender: '', isActive: true,
}

function StudentsPage() {
  const { token, user } = useAuth()

  const [students,     setStudents]     = useState([])
  const [departments,  setDepartments]  = useState([])
  const [search,       setSearch]       = useState('')
  const [isLoading,    setIsLoading]    = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error,        setError]        = useState('')
  const [notice,       setNotice]       = useState('')

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [createForm,   setCreateForm]   = useState(emptyCreateForm)
  const [createErrors, setCreateErrors] = useState({})

  const [isEditOpen,   setIsEditOpen]   = useState(false)
  const [editingId,    setEditingId]    = useState(null)
  const [editForm,     setEditForm]     = useState(emptyEditForm)
  const [editErrors,   setEditErrors]   = useState({})

  const canManage = ['registry', 'admin'].includes(user?.role)

  useEffect(() => {
    async function load() {
      if (!token || !canManage) { setIsLoading(false); return }
      setIsLoading(true)
      try {
        const q = search ? `?search=${encodeURIComponent(search)}` : ''
        const [sp, dp] = await Promise.all([
          apiRequest(`/students${q}`, { headers: getAuthHeaders(token) }),
          apiRequest('/departments?isActive=true', { headers: getAuthHeaders(token) }),
        ])
        setStudents(sp.students)
        setDepartments(dp.departments)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [token, canManage, search])

  function openCreate() { setCreateForm(emptyCreateForm); setCreateErrors({}); setIsCreateOpen(true) }
  function closeCreate() { setIsCreateOpen(false); setCreateErrors({}) }

  async function handleCreate(e) {
    e.preventDefault(); setCreateErrors({}); setIsSubmitting(true)
    try {
      const p = await apiRequest('/students', { method: 'POST', headers: getAuthHeaders(token), body: JSON.stringify(createForm) })
      setStudents((prev) => [p.student, ...prev])
      closeCreate()
      setNotice(`Student record created. Matric number: ${p.student.matricNumber}.`)
    } catch (err) { if (err.details) setCreateErrors(err.details); else setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  function openEdit(student) {
    setEditingId(student.id); setEditErrors({})
    setEditForm({
      fullName:      student.user?.fullName || '',
      email:         student.user?.email || '',
      program:       student.program || '',
      departmentId:  student.department?.id || '',
      level:         String(student.level || ''),
      admissionYear: String(student.admissionYear || ''),
      phoneNumber:   student.phoneNumber || '',
      address:       student.address || '',
      dateOfBirth:   student.dateOfBirth ? String(student.dateOfBirth).slice(0, 10) : '',
      gender:        student.gender || '',
      isActive:      Boolean(student.user?.isActive),
    })
    setIsEditOpen(true)
  }
  function closeEdit() { setIsEditOpen(false); setEditingId(null); setEditErrors({}) }

  async function handleUpdate(e) {
    e.preventDefault(); if (!editingId) return; setEditErrors({}); setIsSubmitting(true)
    try {
      const p = await apiRequest(`/students/${editingId}`, { method: 'PUT', headers: getAuthHeaders(token), body: JSON.stringify(editForm) })
      setStudents((prev) => prev.map((s) => (s.id === editingId ? p.student : s)))
      closeEdit(); setNotice('Student record updated successfully.')
    } catch (err) { if (err.details) setEditErrors(err.details); else setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  if (!canManage) {
    return (
      <section className="rounded-[2rem] border border-sand-200 bg-white px-6 py-8 shadow-sm">
        <h2 className="font-display text-3xl font-bold text-ink-950">Student records are reserved for registry and admin</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-ink-800">Sign in with a registry or admin account to create and manage student records.</p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-teal-500">Student Management</p>
          <h2 className="mt-2 font-display text-4xl font-bold text-ink-950">Academic records</h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-ink-800">
            Create and maintain student enrolment records. Matric numbers are auto-generated on creation.
          </p>
        </div>
        <button
          className="flex flex-shrink-0 items-center gap-2 rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-ink-800"
          onClick={openCreate} type="button"
        >
          <Plus size={16} strokeWidth={2.5} /> New student
        </button>
      </div>

      <div className="rounded-[1.5rem] border border-sand-200 bg-white px-5 py-4 shadow-sm">
        <input className={inputCls} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, matric number, or department…" value={search} />
      </div>

      {isLoading && <Banner message="Loading student records…" />}
      {error     && <Banner message={error}  tone="error"   onDismiss={() => setError('')} />}
      {notice    && <Banner message={notice} tone="success" onDismiss={() => setNotice('')} />}

      {!isLoading && !error && (
        <DataTable
          columns={[
            {
              header: 'Student',
              render: (s) => (
                <div>
                  <p className="font-semibold text-ink-950">{s.user?.fullName}</p>
                  <p className="mt-0.5 text-xs text-ink-800/50">{s.program}</p>
                </div>
              ),
            },
            {
              key: 'matricNumber', header: 'Matric No.', nowrap: true,
              render: (s) => <span className="font-mono text-ink-900">{s.matricNumber}</span>,
            },
            {
              header: 'Department',
              render: (s) => s.department?.name || '—',
            },
            {
              key: 'level', header: 'Level', width: '90px', align: 'center',
            },
            {
              header: '', width: '80px', align: 'right', nowrap: true,
              render: (s) => (
                <button
                  className="rounded-full border border-sand-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-900 transition hover:bg-sand-50"
                  onClick={() => openEdit(s)} type="button"
                >
                  Edit
                </button>
              ),
            },
          ]}
          data={students}
          keyExtractor={(s) => s.id}
          emptyMessage="No students yet. Use the button above to enrol your first student."
        />
      )}

      {/* Create modal */}
      <Modal isOpen={isCreateOpen} onClose={closeCreate} title="Enrol new student" size="lg">
        <StudentForm
          form={createForm} errors={createErrors} departments={departments}
          isSubmitting={isSubmitting} submitLabel="Create student record"
          showPassword onChange={setCreateForm} onSubmit={handleCreate} onCancel={closeCreate}
        />
      </Modal>

      {/* Edit modal */}
      <Modal isOpen={isEditOpen} onClose={closeEdit} title="Edit student record" size="lg">
        <StudentForm
          form={editForm} errors={editErrors} departments={departments}
          isSubmitting={isSubmitting} submitLabel="Save changes"
          showPassword={false} showStatus onChange={setEditForm} onSubmit={handleUpdate} onCancel={closeEdit}
        />
      </Modal>
    </section>
  )
}

/* ─── Student form ────────────────────────────────────────────────────────── */

function StudentForm({ form, errors, departments, isSubmitting, submitLabel, showPassword = false, showStatus = false, onChange, onSubmit, onCancel }) {
  const set = (f, v) => onChange((p) => ({ ...p, [f]: v }))

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {showPassword && (
        <div className="rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 text-sm text-ink-800">
          Matric number is auto-generated using the pattern{' '}
          <span className="font-semibold text-ink-950">NITT/DEPTCODE/YEAR/####</span>.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.fullName}>
          <input className={inputCls} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input className={inputCls} type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </Field>
        {showPassword && (
          <Field label="Password" error={errors.password}>
            <input className={inputCls} type="password" value={form.password} onChange={(e) => set('password', e.target.value)} />
          </Field>
        )}
        <Field label="Program" error={errors.program}>
          <input className={inputCls} value={form.program} onChange={(e) => set('program', e.target.value)} />
        </Field>
        <Field label="Department" error={errors.departmentId}>
          <select className={inputCls} value={form.departmentId || ''} onChange={(e) => set('departmentId', e.target.value)}>
            <option value="">Select department</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.code} — {d.name}</option>)}
          </select>
        </Field>
        <Field label="Level" error={errors.level}>
          <input className={inputCls} type="number" value={form.level} onChange={(e) => set('level', e.target.value)} />
        </Field>
        <Field label="Admission year" error={errors.admissionYear}>
          <input className={inputCls} type="number" value={form.admissionYear} onChange={(e) => set('admissionYear', e.target.value)} />
        </Field>
        <Field label="Phone number" error={errors.phoneNumber}>
          <input className={inputCls} value={form.phoneNumber || ''} onChange={(e) => set('phoneNumber', e.target.value)} />
        </Field>
        <Field label="Date of birth" error={errors.dateOfBirth}>
          <input className={inputCls} type="date" value={form.dateOfBirth || ''} onChange={(e) => set('dateOfBirth', e.target.value)} />
        </Field>
        <Field label="Gender" error={errors.gender}>
          <select className={inputCls} value={form.gender || ''} onChange={(e) => set('gender', e.target.value)}>
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </Field>
        {showStatus && (
          <Field label="Active status" error={errors.isActive}>
            <select className={inputCls} value={String(form.isActive)} onChange={(e) => set('isActive', e.target.value === 'true')}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </Field>
        )}
      </div>

      <Field label="Address" error={errors.address}>
        <textarea className={`${inputCls} min-h-[72px] resize-none`} value={form.address || ''} onChange={(e) => set('address', e.target.value)} />
      </Field>

      <FormActions isSubmitting={isSubmitting} submitLabel={submitLabel} onCancel={onCancel} />
    </form>
  )
}

/* ─── Shared helpers ──────────────────────────────────────────────────────── */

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

const inputCls = 'w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(16,121,128,0.1)]'

export { StudentsPage }
