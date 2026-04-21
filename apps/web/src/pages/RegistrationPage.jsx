import { useEffect, useState } from 'react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { DataTable } from '../components/DataTable.jsx'

function RegistrationPage() {
  const { token, user } = useAuth()
  const [registrations, setRegistrations] = useState([])
  const [courses, setCourses] = useState([])
  const [semester, setSemester] = useState(1)
  const [selectedCourseIds, setSelectedCourseIds] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    async function loadRegistrationData() {
      if (!token || user?.role !== 'student') {
        setIsLoading(false)
        return
      }

      try {
        const [registrationPayload, coursePayload] = await Promise.all([
          apiRequest('/registrations', {
            headers: getAuthHeaders(token),
          }),
          apiRequest('/courses', {
            headers: getAuthHeaders(token),
          }),
        ])

        setRegistrations(registrationPayload.registrations)
        setCourses(coursePayload.courses)
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadRegistrationData()
  }, [token, user?.role])

  useEffect(() => {
    setSelectedCourseIds([])
  }, [semester])

  if (user?.role !== 'student') {
    return (
      <section className="rounded-[2rem] border border-sand-200 bg-white px-6 py-8 shadow-sm">
        <h2 className="font-display text-3xl font-bold text-ink-950">
          Course registration is student-facing
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-ink-800">
          This page becomes useful when signed in as a student because it is wired to the
          student registration endpoints and semester credit checks.
        </p>
      </section>
    )
  }

  const currentRegistrations = registrations.filter(
    (registration) => registration.semester === semester,
  )
  const registeredCourseIds = new Set(
    currentRegistrations.map((registration) => registration.course?.id),
  )
  const availableCourses = courses.filter(
    (course) => course.semester === semester && !registeredCourseIds.has(course.id),
  )
  const registeredUnits = currentRegistrations.reduce(
    (sum, registration) => sum + (registration.course?.creditUnit || 0),
    0,
  )

  async function submitRegistration(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsSubmitting(true)

    try {
      const payload = await apiRequest('/registrations', {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({
          semester,
          courseIds: selectedCourseIds,
        }),
      })

      setRegistrations(payload.registrations)
      setSelectedCourseIds([])
      setNotice('Courses registered successfully.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function dropRegistration(registrationId) {
    setError('')
    setNotice('')

    try {
      await apiRequest(`/registrations/${registrationId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      })

      setRegistrations((current) =>
        current.filter((registration) => registration.id !== registrationId),
      )
      setNotice('Course dropped successfully.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function toggleCourseSelection(courseId) {
    setSelectedCourseIds((current) =>
      current.includes(courseId)
        ? current.filter((item) => item !== courseId)
        : [...current, courseId],
    )
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-teal-500">Registration</p>
        <h2 className="mt-3 font-display text-4xl font-bold text-ink-950">
          Register semester courses
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-ink-800">
          This phase adds live registration APIs with duplicate prevention and credit-limit
          validation against the active academic session.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          className={[
            'rounded-full px-4 py-2 text-sm font-semibold transition',
            semester === 1
              ? 'bg-ink-950 text-white'
              : 'border border-sand-200 bg-white text-ink-800',
          ].join(' ')}
          onClick={() => setSemester(1)}
          type="button"
        >
          Semester 1
        </button>
        <button
          className={[
            'rounded-full px-4 py-2 text-sm font-semibold transition',
            semester === 2
              ? 'bg-ink-950 text-white'
              : 'border border-sand-200 bg-white text-ink-800',
          ].join(' ')}
          onClick={() => setSemester(2)}
          type="button"
        >
          Semester 2
        </button>
      </div>

      <div className="rounded-[1.5rem] border border-sand-200 bg-white px-5 py-4 text-sm text-ink-800 shadow-sm">
        Current semester load: <span className="font-semibold text-ink-950">{registeredUnits}</span>{' '}
        credit units across <span className="font-semibold text-ink-950">{currentRegistrations.length}</span>{' '}
        course{currentRegistrations.length === 1 ? '' : 's'}.
      </div>

      {isLoading ? <PanelMessage message="Loading registration workspace..." /> : null}
      {error ? <PanelMessage message={error} tone="error" /> : null}
      {notice ? <PanelMessage message={notice} tone="success" /> : null}

      {!isLoading ? (
        <div className="space-y-6">
          {/* Available courses table + register button */}
          <form onSubmit={submitRegistration} className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold text-ink-950">Available courses</h3>
              <button
                className="rounded-full bg-ink-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={selectedCourseIds.length === 0 || isSubmitting}
                type="submit"
              >
                {isSubmitting
                  ? 'Submitting…'
                  : selectedCourseIds.length > 0
                    ? `Register ${selectedCourseIds.length} selected`
                    : 'Register selected courses'}
              </button>
            </div>

            <DataTable
              columns={[
                {
                  header: '',
                  width: '48px',
                  render: (course) => (
                    <input
                      type="checkbox"
                      checked={selectedCourseIds.includes(course.id)}
                      onChange={() => toggleCourseSelection(course.id)}
                      className="h-4 w-4 cursor-pointer accent-teal-600"
                    />
                  ),
                },
                {
                  header: 'Course',
                  render: (course) => (
                    <div>
                      <p className="font-semibold text-ink-950">{course.courseCode} — {course.courseTitle}</p>
                      <p className="mt-0.5 text-xs text-ink-800/50">{course.department?.name || '—'} / Level {course.level}</p>
                    </div>
                  ),
                },
                {
                  key: 'creditUnit', header: 'Units', width: '70px', align: 'center', nowrap: true,
                },
              ]}
              data={availableCourses}
              keyExtractor={(c) => c.id}
              emptyMessage="No courses are available for this semester."
            />
          </form>

          {/* Registered courses table */}
          <div className="space-y-4">
            <h3 className="font-display text-2xl font-semibold text-ink-950">Current registrations</h3>
            <DataTable
              columns={[
                {
                  header: 'Course',
                  render: (r) => (
                    <div>
                      <p className="font-semibold text-ink-950">
                        {r.course?.courseCode} — {r.course?.courseTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-800/50">{r.session}</p>
                    </div>
                  ),
                },
                {
                  header: 'Units', width: '70px', align: 'center', nowrap: true,
                  render: (r) => r.course?.creditUnit ?? '—',
                },
                {
                  header: '', width: '80px', align: 'right', nowrap: true,
                  render: (r) => (
                    <button
                      className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-red-600 transition hover:bg-red-50"
                      onClick={() => dropRegistration(r.id)}
                      type="button"
                    >
                      Drop
                    </button>
                  ),
                },
              ]}
              data={currentRegistrations}
              keyExtractor={(r) => r.id}
              emptyMessage="No registered courses yet for this semester."
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}

function PanelMessage({ message, tone = 'neutral' }) {
  return (
    <div
      className={[
        'rounded-[1.5rem] border px-5 py-4 text-sm',
        tone === 'error'
          ? 'border-red-200 bg-red-50 text-red-700'
          : tone === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
            : 'border-sand-200 bg-white text-ink-800',
      ].join(' ')}
    >
      {message}
    </div>
  )
}

export { RegistrationPage }
