import { useEffect, useState } from 'react'
import { API_BASE_URL, apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function ReportsPage() {
  const { user } = useAuth()

  if (user?.role === 'student') {
    return <TranscriptWorkspace ownProfile />
  }

  return (
    <div className="space-y-8">
      <CourseReportWorkspace />
      {['registry', 'admin'].includes(user?.role) ? <TranscriptWorkspace /> : null}
    </div>
  )
}

async function downloadPdf({ path, token, fallbackFileName }) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: getAuthHeaders(token),
  })

  if (!response.ok) {
    let message = 'PDF download failed.'

    try {
      const payload = await response.json()
      message = payload?.message || message
    } catch {
      // Ignore JSON parsing failure and use default message.
    }

    throw new Error(message)
  }

  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const contentDisposition = response.headers.get('content-disposition') || ''
  const fileNameMatch = contentDisposition.match(/filename="?([^"]+)"?/)
  anchor.href = url
  anchor.download = fileNameMatch?.[1] || fallbackFileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.URL.revokeObjectURL(url)
}

function CourseReportWorkspace() {
  const { token, user } = useAuth()
  const [courses, setCourses] = useState([])
  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [report, setReport] = useState(null)
  const [isLoadingMeta, setIsLoadingMeta] = useState(true)
  const [isLoadingReport, setIsLoadingReport] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    async function loadCourses() {
      if (!token) {
        setIsLoadingMeta(false)
        return
      }

        setIsLoadingMeta(true)
        setError('')
        setNotice('')

      try {
        const payload = await apiRequest('/courses', {
          headers: getAuthHeaders(token),
        })

        setCourses(payload.courses)
        setSelectedCourseId((current) => current || payload.courses[0]?.id || '')
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setIsLoadingMeta(false)
      }
    }

    loadCourses()
  }, [token])

  useEffect(() => {
    async function loadReport() {
      if (!token || !selectedCourseId) {
        setReport(null)
        return
      }

      setIsLoadingReport(true)
      setError('')
      setNotice('')

      try {
        const payload = await apiRequest(
          `/reports/course-sheet?courseId=${encodeURIComponent(selectedCourseId)}`,
          {
            headers: getAuthHeaders(token),
          },
        )

        setReport(payload)
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setIsLoadingReport(false)
      }
    }

    loadReport()
  }, [selectedCourseId, token])

  const title =
    user?.role === 'lecturer' ? 'Course performance report' : 'Course sheet reporting'

  return (
    <section className="space-y-5">
      <PageIntro
        eyebrow="Reports"
        title={title}
        description="Review printable, transcript-ready summaries built from the live result workflow and current registration data."
      />

      {isLoadingMeta ? <NoticePanel message="Loading report catalogue..." /> : null}
      {error ? <NoticePanel message={error} tone="error" /> : null}
      {notice ? <NoticePanel message={notice} tone="success" /> : null}

      {courses.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {courses.map((course) => (
            <button
              key={course.id}
              className={[
                'rounded-full px-4 py-2 text-sm font-semibold transition',
                selectedCourseId === course.id
                  ? 'bg-ink-950 text-white'
                  : 'border border-sand-200 bg-white text-ink-800',
              ].join(' ')}
              onClick={() => setSelectedCourseId(course.id)}
              type="button"
            >
              {course.courseCode}
            </button>
          ))}
        </div>
      ) : null}

      {isLoadingReport ? <NoticePanel message="Loading course report..." /> : null}

      {!isLoadingMeta && !error && courses.length === 0 ? (
        <NoticePanel message="No courses are available for this reporting view." />
      ) : null}

      {report ? (
        <div className="space-y-5">
          <div className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-teal-500">
                  {report.session} / Semester {report.semester}
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold text-ink-950">
                  {report.course?.courseCode} - {report.course?.courseTitle}
                </h3>
                <p className="mt-2 text-sm text-ink-800">
                  {report.course?.department?.name || '-'} / Lecturer:{' '}
                  {report.course?.lecturer?.fullName || 'Unassigned'}
                </p>
              </div>
              <button
                className="rounded-full border border-sand-200 px-4 py-2 text-sm font-semibold text-ink-900 transition hover:bg-sand-50"
                onClick={async () => {
                  if (!token || !selectedCourseId) {
                    return
                  }

                  setError('')
                  setNotice('')
                  setIsDownloading(true)

                  try {
                    await downloadPdf({
                      path: `/reports/course-sheet.pdf?courseId=${encodeURIComponent(selectedCourseId)}`,
                      token,
                      fallbackFileName: `course-sheet-${report.course?.courseCode || 'report'}.pdf`,
                    })
                    setNotice('Course report PDF downloaded successfully.')
                  } catch (requestError) {
                    setError(requestError.message)
                  } finally {
                    setIsDownloading(false)
                  }
                }}
                type="button"
              >
                {isDownloading ? 'Preparing PDF...' : 'Download PDF'}
              </button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <StatCard label="Registered" value={report.summary?.totalRegistered || 0} />
            <StatCard label="Entered" value={report.summary?.totalEntered || 0} />
            <StatCard label="Approved" value={report.summary?.approvedCount || 0} />
            <StatCard label="Passes" value={report.summary?.passCount || 0} />
            <StatCard label="Average" value={report.summary?.averageScore || 0} />
          </div>

          <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
            <article className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm">
              <h4 className="font-display text-xl font-semibold text-ink-950">
                Grade distribution
              </h4>
              <div className="mt-4 space-y-3">
                {Object.keys(report.summary?.gradeDistribution || {}).length === 0 ? (
                  <p className="text-sm text-ink-800">No entered grades yet for this sheet.</p>
                ) : (
                  Object.entries(report.summary.gradeDistribution).map(([grade, count]) => (
                    <div
                      key={grade}
                      className="flex items-center justify-between rounded-2xl bg-sand-50 px-4 py-3 text-sm text-ink-900"
                    >
                      <span className="font-semibold">Grade {grade}</span>
                      <span>{count}</span>
                    </div>
                  ))
                )}
              </div>
            </article>

            <article className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm">
              <h4 className="font-display text-xl font-semibold text-ink-950">
                Student result rows
              </h4>
              <div className="mt-4 space-y-3">
                {report.rows?.map((row) => (
                  <div
                    key={row.registrationId}
                    className="rounded-2xl border border-sand-200 px-4 py-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-ink-950">
                          {row.student?.user?.fullName}
                        </p>
                        <p className="mt-1 text-sm text-ink-800">
                          {row.student?.matricNumber}
                        </p>
                      </div>
                      <span className="rounded-full bg-sand-50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-ink-800">
                        {row.result?.status || 'pending'}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-ink-800">
                      {row.result
                        ? `CA ${row.result.caScore} / Exam ${row.result.examScore} / Total ${row.result.totalScore} / Grade ${row.result.grade}`
                        : 'Result not entered yet.'}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function TranscriptWorkspace({ ownProfile = false }) {
  const { token, user } = useAuth()
  const [students, setStudents] = useState([])
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [transcript, setTranscript] = useState(null)
  const [isLoadingMeta, setIsLoadingMeta] = useState(!ownProfile)
  const [isLoadingTranscript, setIsLoadingTranscript] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    async function loadStudents() {
      if (ownProfile || !token) {
        setIsLoadingMeta(false)
        return
      }

        setIsLoadingMeta(true)
        setError('')
        setNotice('')

      try {
        const payload = await apiRequest('/students', {
          headers: getAuthHeaders(token),
        })

        setStudents(payload.students)
        setSelectedStudentId((current) => current || payload.students[0]?.id || '')
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setIsLoadingMeta(false)
      }
    }

    loadStudents()
  }, [ownProfile, token])

  useEffect(() => {
    async function loadTranscript() {
      if (!token) {
        return
      }

      if (!ownProfile && !selectedStudentId) {
        setTranscript(null)
        return
      }

      setIsLoadingTranscript(true)
      setError('')
      setNotice('')

      try {
        const query = ownProfile
          ? '/reports/transcript'
          : `/reports/transcript?studentId=${encodeURIComponent(selectedStudentId)}`
        const payload = await apiRequest(query, {
          headers: getAuthHeaders(token),
        })

        setTranscript(payload)
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setIsLoadingTranscript(false)
      }
    }

    loadTranscript()
  }, [ownProfile, selectedStudentId, token])

  const heading = ownProfile ? 'Transcript view' : 'Transcript lookup'

  return (
    <section className="space-y-5">
      <PageIntro
        eyebrow="Transcript"
        title={heading}
        description="Generate transcript-ready academic summaries from approved results, complete with semester breakdowns, CGPA, and classification."
      />

      {isLoadingMeta ? <NoticePanel message="Loading student records..." /> : null}
      {error ? <NoticePanel message={error} tone="error" /> : null}
      {notice ? <NoticePanel message={notice} tone="success" /> : null}

      {!ownProfile && students.length > 0 ? (
        <div className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-5 shadow-sm">
          <label className="block">
            <span className="text-sm font-semibold text-ink-900">Select student</span>
            <select
              className="mt-3 w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white"
              onChange={(event) => setSelectedStudentId(event.target.value)}
              value={selectedStudentId}
            >
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.user?.fullName} - {student.matricNumber}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {isLoadingTranscript ? <NoticePanel message="Loading transcript..." /> : null}

      {transcript ? (
        <div className="space-y-5">
          <div className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-teal-500">
                  Transcript summary
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold text-ink-950">
                  {transcript.student?.user?.fullName}
                </h3>
                <p className="mt-2 text-sm text-ink-800">
                  {transcript.student?.matricNumber} / {transcript.student?.program}
                </p>
              </div>
              <button
                className="rounded-full border border-sand-200 px-4 py-2 text-sm font-semibold text-ink-900 transition hover:bg-sand-50"
                onClick={async () => {
                  if (!token) {
                    return
                  }

                  setError('')
                  setNotice('')
                  setIsDownloading(true)

                  try {
                    const query = ownProfile
                      ? '/reports/transcript.pdf'
                      : `/reports/transcript.pdf?studentId=${encodeURIComponent(selectedStudentId)}`
                    await downloadPdf({
                      path: query,
                      token,
                      fallbackFileName: `transcript-${transcript.student?.matricNumber || 'student'}.pdf`,
                    })
                    setNotice('Transcript PDF downloaded successfully.')
                  } catch (requestError) {
                    setError(requestError.message)
                  } finally {
                    setIsDownloading(false)
                  }
                }}
                type="button"
              >
                {isDownloading ? 'Preparing PDF...' : 'Download PDF'}
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <StatCard label="CGPA" value={transcript.cumulative?.cgpa || 0} />
            <StatCard
              label="Classification"
              value={transcript.cumulative?.classification || '-'}
            />
            <StatCard label="Units" value={transcript.cumulative?.totalUnits || 0} />
            <StatCard
              label="Quality points"
              value={transcript.cumulative?.totalGradePoints || 0}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {transcript.semesters?.map((semester) => (
              <article
                key={`${semester.session}-${semester.semester}`}
                className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-teal-500">
                      {semester.session}
                    </p>
                    <h4 className="mt-2 font-display text-2xl font-semibold text-ink-950">
                      Semester {semester.semester}
                    </h4>
                  </div>
                  <div className="rounded-2xl bg-sand-50 px-4 py-3 text-right">
                    <p className="text-xs uppercase tracking-[0.18em] text-ink-800/70">GPA</p>
                    <p className="mt-1 font-display text-3xl font-bold text-ink-950">
                      {semester.gpa}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {semester.results.map((result) => (
                    <div
                      key={result.id}
                      className="rounded-2xl border border-sand-200 px-4 py-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-ink-950">
                            {result.courseCode} - {result.courseTitle}
                          </p>
                          <p className="mt-1 text-sm text-ink-800">
                            {result.creditUnit} units / Total {result.totalScore}
                          </p>
                        </div>
                        <p className="font-display text-2xl font-bold text-ink-950">
                          {result.grade}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}

function PageIntro({ eyebrow, title, description }) {
  return (
    <div>
      <p className="text-sm uppercase tracking-[0.3em] text-teal-500">{eyebrow}</p>
      <h2 className="mt-3 font-display text-4xl font-bold text-ink-950">{title}</h2>
      <p className="mt-3 max-w-3xl text-base leading-7 text-ink-800">{description}</p>
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <article className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm">
      <p className="text-xs uppercase tracking-[0.18em] text-ink-800/70">{label}</p>
      <p className="mt-3 font-display text-3xl font-bold text-ink-950">{value}</p>
    </article>
  )
}

function NoticePanel({ message, tone = 'default' }) {
  const className =
    tone === 'error'
      ? 'border-red-200 bg-red-50 text-red-700'
      : 'border-sand-200 bg-white text-ink-800'

  return (
    <div className={`rounded-[1.5rem] border px-5 py-4 text-sm shadow-sm ${className}`}>
      {message}
    </div>
  )
}

export { ReportsPage }
