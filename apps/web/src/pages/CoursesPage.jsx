import { useEffect, useMemo, useState } from 'react'
import { Plus, BookOpen } from 'lucide-react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Modal } from '../components/Modal.jsx'
import { DataTable } from '../components/DataTable.jsx'

const emptyCourseForm = {
  courseCode: '', courseTitle: '', creditUnit: '2',
  departmentId: '', level: '100', semester: '1',
}

function CoursesPage() {
  const { token, user } = useAuth()

  const [courses,      setCourses]      = useState([])
  const [departments,  setDepartments]  = useState([])
  const [lecturers,    setLecturers]    = useState([])
  const [search,       setSearch]       = useState('')
  const [isLoading,    setIsLoading]    = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error,        setError]        = useState('')
  const [notice,       setNotice]       = useState('')

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [createForm,   setCreateForm]   = useState(emptyCourseForm)
  const [createErrors, setCreateErrors] = useState({})

  const [isEditOpen,   setIsEditOpen]   = useState(false)
  const [editingId,    setEditingId]    = useState(null)
  const [editForm,     setEditForm]     = useState({ ...emptyCourseForm, lecturerId: '' })
  const [editErrors,   setEditErrors]   = useState({})

  const canManage = ['registry', 'admin'].includes(user?.role)

  useEffect(() => {
    async function load() {
      if (!token) { setIsLoading(false); return }
      setIsLoading(true)
      try {
        const q = search ? `?search=${encodeURIComponent(search)}` : ''
        const reqs = [
          apiRequest(`/courses${q}`, { headers: getAuthHeaders(token) }),
          apiRequest('/departments?isActive=true', { headers: getAuthHeaders(token) }),
        ]
        if (canManage) reqs.push(apiRequest('/users?role=lecturer', { headers: getAuthHeaders(token) }))
        const [cp, dp, lp] = await Promise.all(reqs)
        setCourses(cp.courses)
        setDepartments(dp.departments)
        setLecturers(lp?.users || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [token, canManage, search])

  /* ── Create ── */
  function openCreate() { setCreateForm(emptyCourseForm); setCreateErrors({}); setIsCreateOpen(true) }
  function closeCreate() { setIsCreateOpen(false); setCreateErrors({}) }

  async function handleCreate(e) {
    e.preventDefault(); setCreateErrors({}); setIsSubmitting(true)
    try {
      const p = await apiRequest('/courses', { method: 'POST', headers: getAuthHeaders(token), body: JSON.stringify(createForm) })
      setCourses((prev) => [...prev, p.course].sort((a, b) => a.courseCode.localeCompare(b.courseCode)))
      closeCreate(); setNotice('Course created successfully.')
    } catch (err) { if (err.details) setCreateErrors(err.details); else setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  /* ── Edit ── */
  function openEdit(course) {
    setEditingId(course.id); setEditErrors({})
    setEditForm({
      courseCode:   course.courseCode,
      courseTitle:  course.courseTitle,
      creditUnit:   String(course.creditUnit),
      departmentId: course.department?.id || '',
      level:        String(course.level),
      semester:     String(course.semester),
      lecturerId:   course.lecturer?.id || '',
    })
    setIsEditOpen(true)
  }
  function closeEdit() { setIsEditOpen(false); setEditingId(null); setEditErrors({}) }

  async function handleUpdate(e) {
    e.preventDefault(); if (!editingId) return; setEditErrors({}); setIsSubmitting(true)
    try {
      const { lecturerId, ...coursePayload } = editForm
      const up = await apiRequest(`/courses/${editingId}`, { method: 'PUT', headers: getAuthHeaders(token), body: JSON.stringify(coursePayload) })
      let finalCourse = up.course
      const ap = await apiRequest(`/courses/${editingId}/assign-lecturer`, { method: 'POST', headers: getAuthHeaders(token), body: JSON.stringify({ lecturerId }) })
      finalCourse = ap.course
      setCourses((prev) => prev.map((c) => (c.id === editingId ? finalCourse : c)))
      closeEdit(); setNotice('Course updated successfully.')
    } catch (err) { if (err.details) setEditErrors(err.details); else setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  async function handleDelete(courseId) {
    try {
      await apiRequest(`/courses/${courseId}`, { method: 'DELETE', headers: getAuthHeaders(token) })
      setCourses((prev) => prev.filter((c) => c.id !== courseId))
      setNotice('Course deleted.')
    } catch (err) { setError(err.message) }
  }

  const displayedCourses = useMemo(() => courses, [courses])

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-teal-500">Course Management</p>
          <h2 className="mt-2 font-display text-4xl font-bold text-ink-950">
            {user?.role === 'lecturer' ? 'Assigned courses' : 'Academic course catalogue'}
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-ink-800">
            {user?.role === 'lecturer'
              ? 'Courses currently assigned to you this session.'
              : 'Browse, create, and manage courses across all departments.'}
          </p>
        </div>
        {canManage && (
          <button
            className="flex flex-shrink-0 items-center gap-2 rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-ink-800"
            onClick={openCreate} type="button"
          >
            <Plus size={16} strokeWidth={2.5} /> New course
          </button>
        )}
      </div>

      <div className="rounded-[1.5rem] border border-sand-200 bg-white px-5 py-4 shadow-sm">
        <input className={inputCls} onChange={(e) => setSearch(e.target.value)} placeholder="Search by course code or title…" value={search} />
      </div>

      {isLoading && <Banner message="Loading courses…" />}
      {error     && <Banner message={error}  tone="error"   onDismiss={() => setError('')} />}
      {notice    && <Banner message={notice} tone="success" onDismiss={() => setNotice('')} />}

      {!isLoading && !error && (
        <DataTable
          columns={[
            {
              header: 'Course',
              render: (c) => (
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-600">{c.courseCode}</p>
                  <p className="mt-1 font-semibold text-ink-950">{c.courseTitle}</p>
                </div>
              ),
            },
            {
              header: 'Department',
              render: (c) => c.department?.name || '—',
            },
            {
              key: 'level', header: 'Level', width: '80px', align: 'center', nowrap: true,
            },
            {
              key: 'semester', header: 'Sem.', width: '70px', align: 'center', nowrap: true,
            },
            {
              key: 'creditUnit', header: 'Units', width: '70px', align: 'center', nowrap: true,
            },
            {
              header: 'Lecturer',
              render: (c) => (
                <span className={c.lecturer?.fullName ? 'text-ink-900' : 'text-ink-800/40'}>
                  {c.lecturer?.fullName || 'Unassigned'}
                </span>
              ),
            },
            ...(canManage ? [{
              header: '', width: '120px', align: 'right', nowrap: true,
              render: (c) => (
                <div className="flex items-center justify-end gap-2">
                  <button
                    className="rounded-full border border-sand-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-900 transition hover:bg-sand-50"
                    onClick={() => openEdit(c)} type="button"
                  >
                    Edit
                  </button>
                  {user?.role === 'admin' && (
                    <button
                      className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-red-600 transition hover:bg-red-50"
                      onClick={() => handleDelete(c.id)} type="button"
                    >
                      Del
                    </button>
                  )}
                </div>
              ),
            }] : []),
          ]}
          data={displayedCourses}
          keyExtractor={(c) => c.id}
          emptyMessage={canManage ? 'No courses yet. Use the button above to add your first course.' : 'No courses are available for your department yet.'}
        />
      )}

      {/* Create modal */}
      <Modal isOpen={isCreateOpen} onClose={closeCreate} title="New course">
        <CourseForm
          form={createForm} errors={createErrors} departments={departments}
          lecturers={[]} isSubmitting={isSubmitting}
          submitLabel="Create course" showLecturer={false}
          onChange={setCreateForm} onSubmit={handleCreate} onCancel={closeCreate}
        />
      </Modal>

      {/* Edit modal */}
      <Modal isOpen={isEditOpen} onClose={closeEdit} title="Edit course">
        <CourseForm
          form={editForm} errors={editErrors} departments={departments}
          lecturers={lecturers} isSubmitting={isSubmitting}
          submitLabel="Save changes" showLecturer
          onChange={setEditForm} onSubmit={handleUpdate} onCancel={closeEdit}
        />
      </Modal>
    </section>
  )
}

/* ─── Course form ─────────────────────────────────────────────────────────── */

function CourseForm({ form, errors, departments, lecturers, isSubmitting, submitLabel, showLecturer, onChange, onSubmit, onCancel }) {
  const set = (f, v) => onChange((p) => ({ ...p, [f]: v }))

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Course code" error={errors.courseCode}>
          <input className={inputCls} value={form.courseCode} onChange={(e) => set('courseCode', e.target.value)} placeholder="e.g. CSC 301" />
        </Field>
        <Field label="Credit unit" error={errors.creditUnit}>
          <input className={inputCls} type="number" min="1" max="6" value={form.creditUnit} onChange={(e) => set('creditUnit', e.target.value)} />
        </Field>
        <Field label="Course title" error={errors.courseTitle} className="sm:col-span-2">
          <input className={inputCls} value={form.courseTitle} onChange={(e) => set('courseTitle', e.target.value)} placeholder="e.g. Data Structures & Algorithms" />
        </Field>
        <Field label="Department" error={errors.departmentId}>
          <select className={inputCls} value={form.departmentId} onChange={(e) => set('departmentId', e.target.value)}>
            <option value="">Select department</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.code} — {d.name}</option>)}
          </select>
        </Field>
        <Field label="Level" error={errors.level}>
          <input className={inputCls} type="number" value={form.level} onChange={(e) => set('level', e.target.value)} placeholder="e.g. 300" />
        </Field>
        <Field label="Semester" error={errors.semester}>
          <select className={inputCls} value={form.semester} onChange={(e) => set('semester', e.target.value)}>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
          </select>
        </Field>
        {showLecturer && (
          <Field label="Assign lecturer" error={errors.lecturerId}>
            <select className={inputCls} value={form.lecturerId || ''} onChange={(e) => set('lecturerId', e.target.value)}>
              <option value="">Unassigned</option>
              {lecturers.map((l) => <option key={l.id} value={l.id}>{l.fullName}</option>)}
            </select>
          </Field>
        )}
      </div>
      <FormActions isSubmitting={isSubmitting} submitLabel={submitLabel} onCancel={onCancel} />
    </form>
  )
}

/* ─── Shared helpers ──────────────────────────────────────────────────────── */

function Detail({ label, value }) {
  return (
    <div className="rounded-2xl bg-sand-50 px-3 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-800/50">{label}</p>
      <p className="mt-1 text-sm font-semibold text-ink-950">{value}</p>
    </div>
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

const inputCls = 'w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(16,121,128,0.1)]'

export { CoursesPage }
