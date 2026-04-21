import { useEffect, useMemo, useState } from 'react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { DataTable } from '../components/DataTable.jsx'

/* ─── Status colour map ───────────────────────────────────────────────────── */
const statusToneMap = {
  draft:        'bg-sand-50 text-ink-800',
  submitted:    'bg-amber-50 text-amber-700',
  verified:     'bg-sky-50 text-sky-700',
  approved:     'bg-emerald-50 text-emerald-700',
  rejected:     'bg-red-50 text-red-700',
  'not-entered':'bg-sand-50 text-ink-800',
}

function StatusBadge({ status }) {
  const cls = statusToneMap[status] || statusToneMap['not-entered']
  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${cls}`}>
      {status === 'not-entered' ? 'Not entered' : status.replace(/-/g, ' ')}
    </span>
  )
}

/* ─── Router ──────────────────────────────────────────────────────────────── */
function ResultsPage() {
  const { user } = useAuth()
  if (user?.role === 'student')                           return <StudentResultsView />
  if (user?.role === 'lecturer')                          return <LecturerResultsView />
  if (['hod', 'registry', 'admin'].includes(user?.role)) return <ApprovalQueueView />
  return (
    <section className="rounded-[2rem] border border-sand-200 bg-white px-6 py-8 shadow-sm">
      <h2 className="font-display text-3xl font-bold text-ink-950">Results workspace</h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-ink-800">
        Sign in with a student, lecturer, HOD, registry, or admin account to access the result workflow.
      </p>
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* Student view — semester summary cards + per-semester course table           */
/* ─────────────────────────────────────────────────────────────────────────── */
function StudentResultsView() {
  const { token } = useAuth()
  const [summary, setSummary] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      if (!token) { setIsLoading(false); return }
      setIsLoading(true); setError('')
      try {
        const p = await apiRequest('/results/summary', { headers: getAuthHeaders(token) })
        setSummary(p)
      } catch (err) { setError(err.message) }
      finally { setIsLoading(false) }
    }
    load()
  }, [token])

  return (
    <section className="space-y-6">
      <PageIntro
        eyebrow="Student Results"
        title="Approved semester results"
        description="Approved results roll up into semester GPA and cumulative CGPA giving you a real academic performance view."
      />

      {isLoading && <FeedbackPanel message="Loading approved results…" />}
      {error     && <FeedbackPanel message={error} tone="error" />}

      {!isLoading && !error && (
        summary?.semesters?.length ? (
          <>
            {/* Cumulative summary row */}
            <div className="grid gap-5 md:grid-cols-3">
              <MetricCard label="Student"        value={summary.student?.user?.fullName || '—'} />
              <MetricCard label="Matric number"  value={summary.student?.matricNumber || '—'} />
              <MetricCard label="Cumulative CGPA" value={summary.cumulative?.cgpa ?? 0} />
            </div>

            {/* One table per semester */}
            {summary.semesters.map((sem) => (
              <div key={`${sem.session}-${sem.semester}`} className="space-y-3">
                {/* Semester header */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border border-sand-200 bg-white px-5 py-4 shadow-sm">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-500">{sem.session}</p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-ink-950">Semester {sem.semester}</h3>
                  </div>
                  <div className="flex gap-4 text-right">
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-ink-800/60">GPA</p>
                      <p className="mt-1 font-display text-3xl font-bold text-ink-950">{sem.gpa}</p>
                    </div>
                    <div className="rounded-2xl bg-sand-50 px-4 py-3">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-ink-800/60">Units</p>
                      <p className="mt-1 font-display text-3xl font-bold text-ink-950">{sem.totalUnits}</p>
                    </div>
                  </div>
                </div>

                {/* Course results table */}
                <DataTable
                  columns={[
                    {
                      header: 'Course',
                      render: (r) => (
                        <div>
                          <p className="font-semibold text-ink-950">{r.courseCode} — {r.courseTitle}</p>
                          <p className="mt-0.5 text-xs text-ink-800/50">{r.creditUnit} credit unit{r.creditUnit !== 1 ? 's' : ''}</p>
                        </div>
                      ),
                    },
                    { key: 'caScore',    header: 'CA',    width: '70px',  align: 'center', nowrap: true },
                    { key: 'examScore',  header: 'Exam',  width: '70px',  align: 'center', nowrap: true },
                    { key: 'totalScore', header: 'Total', width: '70px',  align: 'center', nowrap: true },
                    {
                      header: 'Grade', width: '70px', align: 'center', nowrap: true,
                      render: (r) => (
                        <span className="font-display text-lg font-bold text-ink-950">{r.grade}</span>
                      ),
                    },
                    {
                      header: 'Remark', width: '110px',
                      render: (r) => (
                        <span className="text-xs font-semibold text-ink-800">{r.remark}</span>
                      ),
                    },
                  ]}
                  data={sem.results || []}
                  keyExtractor={(r) => r.id}
                  emptyMessage="No approved results in this semester."
                />
              </div>
            ))}
          </>
        ) : (
          <FeedbackPanel message="No approved results are available yet for your profile." />
        )
      )}
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* Lecturer view — course selector + inline-editable score sheet table         */
/* ─────────────────────────────────────────────────────────────────────────── */
function LecturerResultsView() {
  const { token } = useAuth()
  const [courses, setCourses]                 = useState([])
  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [sheet, setSheet]                     = useState(null)
  const [entryValues, setEntryValues]         = useState({})
  const [isLoadingCourses, setIsLoadingCourses] = useState(true)
  const [isLoadingSheet,  setIsLoadingSheet]  = useState(false)
  const [isSaving, setIsSaving]               = useState(false)
  const [error,  setError]                    = useState('')
  const [notice, setNotice]                   = useState('')

  useEffect(() => {
    async function loadCourses() {
      if (!token) { setIsLoadingCourses(false); return }
      setIsLoadingCourses(true); setError('')
      try {
        const p = await apiRequest('/courses', { headers: getAuthHeaders(token) })
        setCourses(p.courses)
        setSelectedCourseId((cur) => cur || p.courses[0]?.id || '')
      } catch (err) { setError(err.message) }
      finally { setIsLoadingCourses(false) }
    }
    loadCourses()
  }, [token])

  useEffect(() => {
    async function loadSheet() {
      if (!token || !selectedCourseId) { setSheet(null); return }
      setIsLoadingSheet(true); setError('')
      try {
        const p = await apiRequest(`/results/course-sheet?courseId=${encodeURIComponent(selectedCourseId)}`, { headers: getAuthHeaders(token) })
        setSheet(p)
        setEntryValues(buildEntryState(p.rows))
      } catch (err) { setError(err.message) }
      finally { setIsLoadingSheet(false) }
    }
    loadSheet()
  }, [token, selectedCourseId])

  const sheetRows = sheet?.rows || []
  const completedEntries = useMemo(
    () => sheetRows.filter((row) => {
      const v = entryValues[row.registrationId]
      return v?.caScore !== '' && v?.examScore !== ''
    }),
    [entryValues, sheetRows],
  )

  async function persistEntries(mode) {
    if (!sheet || !selectedCourseId) return
    setError(''); setNotice('')

    const partialRow = sheetRows.find((row) => {
      const v = entryValues[row.registrationId]
      const hasAny = v?.caScore !== '' || v?.examScore !== ''
      const isComplete = v?.caScore !== '' && v?.examScore !== ''
      return hasAny && !isComplete
    })
    if (partialRow) { setError('Complete both CA and exam scores before saving.'); return }
    if (completedEntries.length === 0) { setError('Enter at least one complete score row before saving.'); return }

    setIsSaving(true)
    try {
      const p = await apiRequest(`/results/course-sheet/${selectedCourseId}`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify({
          session: sheet.session, semester: sheet.semester, mode,
          entries: completedEntries.map((row) => ({
            registrationId: row.registrationId,
            caScore:   Number(entryValues[row.registrationId].caScore),
            examScore: Number(entryValues[row.registrationId].examScore),
          })),
        }),
      })
      setSheet(p); setEntryValues(buildEntryState(p.rows))
      setNotice(mode === 'submitted' ? 'Sheet submitted for verification.' : 'Sheet saved as draft.')
    } catch (err) { setError(err.message) }
    finally { setIsSaving(false) }
  }

  function updateEntry(registrationId, field, value) {
    setEntryValues((cur) => ({ ...cur, [registrationId]: { ...cur[registrationId], [field]: value } }))
  }

  return (
    <section className="space-y-6">
      <PageIntro
        eyebrow="Lecturer Results"
        title="Assigned course score sheets"
        description="Enter scores against real registrations, save drafts, and push completed sheets into the review pipeline."
      />

      {isLoadingCourses && <FeedbackPanel message="Loading assigned courses…" />}
      {error   && <FeedbackPanel message={error}  tone="error"   />}
      {notice  && <FeedbackPanel message={notice} tone="success" />}

      {!isLoadingCourses && courses.length === 0 && (
        <FeedbackPanel message="No courses are currently assigned to your lecturer account." />
      )}

      {courses.length > 0 && (
        <>
          {/* Course selector pills */}
          <div className="flex flex-wrap gap-3">
            {courses.map((c) => (
              <button
                key={c.id}
                className={['rounded-full px-4 py-2 text-sm font-semibold transition', selectedCourseId === c.id ? 'bg-ink-950 text-white' : 'border border-sand-200 bg-white text-ink-800'].join(' ')}
                onClick={() => setSelectedCourseId(c.id)}
                type="button"
              >
                {c.courseCode}
              </button>
            ))}
          </div>

          {isLoadingSheet && <FeedbackPanel message="Loading course sheet…" />}

          {sheet && (
            <div className="space-y-4">
              {/* Sheet header card */}
              <div className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-teal-500">{sheet.session}</p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-ink-950">
                      {sheet.course?.courseCode} — {sheet.course?.courseTitle}
                    </h3>
                    <p className="mt-1 text-sm text-ink-800">
                      Semester {sheet.semester} / {sheet.course?.creditUnit} units / {sheet.course?.department?.name || '—'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      className="rounded-full border border-sand-200 px-4 py-2 text-sm font-semibold text-ink-900 transition hover:bg-sand-50 disabled:opacity-60"
                      disabled={isSaving} onClick={() => persistEntries('draft')} type="button"
                    >
                      {isSaving ? 'Saving…' : 'Save draft'}
                    </button>
                    <button
                      className="rounded-full bg-ink-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:opacity-60"
                      disabled={isSaving} onClick={() => persistEntries('submitted')} type="button"
                    >
                      {isSaving ? 'Submitting…' : 'Submit for verification'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Score-entry table */}
              <DataTable
                columns={[
                  {
                    header: 'Student',
                    render: (row) => (
                      <div>
                        <p className="font-semibold text-ink-950">{row.student?.user?.fullName}</p>
                        <p className="mt-0.5 text-xs text-ink-800/50">{row.student?.matricNumber} / Level {row.student?.level}</p>
                      </div>
                    ),
                  },
                  {
                    header: 'CA  /30', width: '110px',
                    render: (row) => {
                      const isApproved = row.result?.status === 'approved'
                      const v = entryValues[row.registrationId] || { caScore: '', examScore: '' }
                      return (
                        <input
                          className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm font-semibold text-ink-950 outline-none transition focus:border-teal-500 focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={isApproved} min="0" max="30" type="number"
                          value={v.caScore}
                          onChange={(e) => updateEntry(row.registrationId, 'caScore', e.target.value)}
                        />
                      )
                    },
                  },
                  {
                    header: 'Exam  /70', width: '110px',
                    render: (row) => {
                      const isApproved = row.result?.status === 'approved'
                      const v = entryValues[row.registrationId] || { caScore: '', examScore: '' }
                      return (
                        <input
                          className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm font-semibold text-ink-950 outline-none transition focus:border-teal-500 focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={isApproved} min="0" max="70" type="number"
                          value={v.examScore}
                          onChange={(e) => updateEntry(row.registrationId, 'examScore', e.target.value)}
                        />
                      )
                    },
                  },
                  {
                    header: 'Total', width: '75px', align: 'center', nowrap: true,
                    render: (row) => {
                      const v = entryValues[row.registrationId] || {}
                      const total = v.caScore !== '' && v.examScore !== ''
                        ? Number(v.caScore) + Number(v.examScore)
                        : row.result?.totalScore ?? '—'
                      return <span className="font-semibold text-ink-950">{total}</span>
                    },
                  },
                  {
                    header: 'Grade', width: '70px', align: 'center', nowrap: true,
                    render: (row) => (
                      <span className="font-display text-lg font-bold text-ink-950">
                        {row.result?.grade ?? '—'}
                      </span>
                    ),
                  },
                  {
                    header: 'Status', width: '120px', nowrap: true,
                    render: (row) => <StatusBadge status={row.result?.status || 'not-entered'} />,
                  },
                ]}
                data={sheetRows}
                keyExtractor={(row) => row.registrationId}
                emptyMessage="No registered students found for this course sheet."
              />
            </div>
          )}
        </>
      )}
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────────────────── */
/* Approval queue view — filterable table with action buttons                  */
/* ─────────────────────────────────────────────────────────────────────────── */
function ApprovalQueueView() {
  const { token, user } = useAuth()
  const [activeStatus, setActiveStatus] = useState(defaultQueueStatus(user?.role))
  const [results, setResults]           = useState([])
  const [isLoading, setIsLoading]       = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error,  setError]              = useState('')
  const [notice, setNotice]             = useState('')

  const statusOptions = approvalStatusOptions(user?.role)
  const queueTitle =
    user?.role === 'hod'      ? 'Department verification queue' :
    user?.role === 'registry' ? 'Registry approval queue'       :
                                'Result review control room'

  useEffect(() => {
    async function load() {
      if (!token) { setIsLoading(false); return }
      setIsLoading(true); setError('')
      try {
        const p = await apiRequest(`/results?status=${encodeURIComponent(activeStatus)}`, { headers: getAuthHeaders(token) })
        setResults(p.results)
      } catch (err) { setError(err.message) }
      finally { setIsLoading(false) }
    }
    load()
  }, [activeStatus, token])

  async function handleResultAction(resultId, action) {
    setError(''); setNotice(''); setIsSubmitting(true)
    try {
      let body
      if (action === 'reject') {
        const note = window.prompt('Add a short rejection note that will be visible when the sheet returns to the lecturer.')
        if (!note) { setIsSubmitting(false); return }
        body = JSON.stringify({ note })
      }
      await apiRequest(`/results/${resultId}/${action}`, { method: 'POST', headers: getAuthHeaders(token), body })
      setResults((cur) => cur.filter((r) => r.id !== resultId))
      setNotice(actionLabel(action))
    } catch (err) { setError(err.message) }
    finally { setIsSubmitting(false) }
  }

  return (
    <section className="space-y-6">
      <PageIntro eyebrow="Result Review" title={queueTitle}
        description="Result sheets move in sequence from lecturer submission to verification and final approval, with rejection notes when something needs to go back."
      />

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-3">
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            className={['rounded-full px-4 py-2 text-sm font-semibold transition', activeStatus === opt.value ? 'bg-ink-950 text-white' : 'border border-sand-200 bg-white text-ink-800'].join(' ')}
            onClick={() => setActiveStatus(opt.value)} type="button"
          >
            {opt.label}
          </button>
        ))}
      </div>

      {isLoading   && <FeedbackPanel message="Loading review queue…" />}
      {error       && <FeedbackPanel message={error}  tone="error"   />}
      {notice      && <FeedbackPanel message={notice} tone="success" />}

      {!isLoading && !error && (
        <DataTable
          columns={[
            {
              header: 'Course',
              render: (r) => (
                <div>
                  <p className="font-semibold text-ink-950">{r.course?.courseCode} — {r.course?.courseTitle}</p>
                  <p className="mt-0.5 text-xs text-ink-800/50">{r.session} / Sem {r.semester}</p>
                </div>
              ),
            },
            {
              header: 'Student',
              render: (r) => (
                <div>
                  <p className="font-semibold text-ink-950">{r.student?.user?.fullName}</p>
                  <p className="mt-0.5 text-xs text-ink-800/50">{r.student?.matricNumber}</p>
                </div>
              ),
            },
            { key: 'caScore',    header: 'CA',    width: '60px', align: 'center', nowrap: true },
            { key: 'examScore',  header: 'Exam',  width: '60px', align: 'center', nowrap: true },
            { key: 'totalScore', header: 'Total', width: '65px', align: 'center', nowrap: true },
            {
              header: 'Grade', width: '65px', align: 'center', nowrap: true,
              render: (r) => <span className="font-display text-lg font-bold text-ink-950">{r.grade}</span>,
            },
            {
              header: 'Status', width: '110px', nowrap: true,
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              header: 'Actions', width: '220px', align: 'right', nowrap: true,
              render: (r) => (
                <div className="flex items-center justify-end gap-2">
                  {canVerifyQueue(user?.role, activeStatus) && (
                    <button
                      className="rounded-full bg-ink-950 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-800 disabled:opacity-60"
                      disabled={isSubmitting} onClick={() => handleResultAction(r.id, 'verify')} type="button"
                    >
                      Verify
                    </button>
                  )}
                  {canApproveQueue(user?.role, activeStatus) && (
                    <button
                      className="rounded-full bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
                      disabled={isSubmitting} onClick={() => handleResultAction(r.id, 'approve')} type="button"
                    >
                      Approve
                    </button>
                  )}
                  <button
                    className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                    disabled={isSubmitting} onClick={() => handleResultAction(r.id, 'reject')} type="button"
                  >
                    Reject
                  </button>
                </div>
              ),
            },
          ]}
          data={results}
          keyExtractor={(r) => r.id}
          emptyMessage="No result records are waiting in this stage right now."
        />
      )}
    </section>
  )
}

/* ─── Helpers ─────────────────────────────────────────────────────────────── */

function buildEntryState(rows) {
  return rows.reduce((acc, row) => {
    acc[row.registrationId] = {
      caScore:   row.result?.caScore?.toString()   || '',
      examScore: row.result?.examScore?.toString() || '',
    }
    return acc
  }, {})
}

function defaultQueueStatus(role) {
  return role === 'registry' ? 'verified' : 'submitted'
}

function approvalStatusOptions(role) {
  if (role === 'admin') {
    return [
      { label: 'Submitted', value: 'submitted' },
      { label: 'Verified',  value: 'verified'  },
      { label: 'Rejected',  value: 'rejected'  },
      { label: 'Approved',  value: 'approved'  },
    ]
  }
  if (role === 'registry') {
    return [
      { label: 'Verified',  value: 'verified'  },
      { label: 'Approved',  value: 'approved'  },
      { label: 'Rejected',  value: 'rejected'  },
    ]
  }
  return [
    { label: 'Submitted', value: 'submitted' },
    { label: 'Verified',  value: 'verified'  },
    { label: 'Rejected',  value: 'rejected'  },
  ]
}

function canVerifyQueue(role, status) {
  return status === 'submitted' && ['hod', 'admin'].includes(role)
}
function canApproveQueue(role, status) {
  return status === 'verified' && ['registry', 'admin'].includes(role)
}
function actionLabel(action) {
  if (action === 'verify')  return 'Result moved into the verified stage.'
  if (action === 'approve') return 'Result approved successfully.'
  return 'Result rejected and returned with a note.'
}

/* ─── Shared UI ───────────────────────────────────────────────────────────── */

function PageIntro({ eyebrow, title, description }) {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.3em] text-teal-500">{eyebrow}</p>
      <h2 className="mt-3 font-display text-4xl font-bold text-ink-950">{title}</h2>
      <p className="mt-3 max-w-3xl text-base leading-7 text-ink-800">{description}</p>
    </div>
  )
}

function MetricCard({ label, value }) {
  return (
    <article className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm">
      <p className="text-xs uppercase tracking-[0.18em] text-ink-800/70">{label}</p>
      <p className="mt-3 font-display text-3xl font-bold text-ink-950">{value}</p>
    </article>
  )
}

function FeedbackPanel({ message, tone = 'default' }) {
  const cls =
    tone === 'error'   ? 'border-red-200 bg-red-50 text-red-700' :
    tone === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' :
                         'border-sand-200 bg-white text-ink-800'
  return (
    <div className={`rounded-[1.5rem] border px-5 py-4 text-sm shadow-sm ${cls}`}>{message}</div>
  )
}

export { ResultsPage }
