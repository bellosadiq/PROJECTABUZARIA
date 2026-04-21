import { Link } from 'react-router-dom'
import {
  ClipboardList,
  BookOpen,
  FileBarChart2,
  BookMarked,
  Users,
  UserCog,
  ShieldCheck,
  Settings,
  Building2,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

/* ─── Role configuration ─────────────────────────────────────────────────── */

const roleConfig = {
  student: {
    heading:     'Your academic workspace',
    subheading:  'Student',
    summary:
      'View your approved results, track GPA progression, manage course registration, and download your official academic transcript.',
    accent: 'teal',
    quickActions: [
      {
        to:    '/results',
        icon:  ClipboardList,
        label: 'Semester Results',
        desc:  'Approved scores and GPA summary',
      },
      {
        to:    '/courses/register',
        icon:  BookMarked,
        label: 'Course Registration',
        desc:  "Register for this semester's courses",
      },
      {
        to:    '/reports',
        icon:  FileBarChart2,
        label: 'My Transcript',
        desc:  'Download your academic transcript (PDF)',
      },
    ],
    infoCards: [
      {
        title: 'How results reach you',
        body:  'Your scores pass through a 4-stage review — entered by your lecturer, verified by the HOD, then approved by the registry before they appear here as locked, official results.',
      },
      {
        title: 'Credit unit limits',
        body:  'The maximum credit units you can register per semester is set by the registry each academic session. Check your department for the current limit.',
      },
      {
        title: 'Transcript generation',
        body:  'Once results are approved, your transcript is available as a downloadable PDF from the Reports page — ready for official submission.',
      },
    ],
  },

  lecturer: {
    heading:    'Lecturer workspace',
    subheading: 'Lecturer',
    summary:
      'Manage your assigned courses, enter and submit student scores, and track result batches through the departmental review pipeline.',
    accent: 'teal',
    quickActions: [
      {
        to:    '/courses',
        icon:  BookOpen,
        label: 'My Courses',
        desc:  'Courses assigned to you this session',
      },
      {
        to:    '/results',
        icon:  ClipboardList,
        label: 'Enter Results',
        desc:  'Draft and submit student scores',
      },
      {
        to:    '/reports',
        icon:  FileBarChart2,
        label: 'Course Reports',
        desc:  'Course-level result summaries',
      },
    ],
    infoCards: [
      {
        title: 'Submission workflow',
        body:  'Scores stay in draft until you submit them. Once submitted, your HOD reviews the batch and either approves it or returns it to you with a correction note.',
      },
      {
        title: 'Result entry window',
        body:  'Score entry is only available when the registry has opened the result entry window. If the window is closed, contact your HOD or the registry.',
      },
      {
        title: 'Re-submissions',
        body:  'If your HOD returns a batch, update the flagged scores and resubmit. Each action — including returns and re-submissions — is recorded in the audit log.',
      },
    ],
  },

  hod: {
    heading:    'HOD verification desk',
    subheading: 'Head of Department',
    summary:
      'Review lecturer-submitted result batches, verify academic accuracy, and forward approved results to the registry for final sign-off.',
    accent: 'teal',
    quickActions: [
      {
        to:    '/results',
        icon:  ClipboardList,
        label: 'Pending Approvals',
        desc:  'Batches awaiting your verification',
      },
      {
        to:    '/courses',
        icon:  BookOpen,
        label: 'Department Courses',
        desc:  'All courses under your department',
      },
      {
        to:    '/reports',
        icon:  FileBarChart2,
        label: 'Department Reports',
        desc:  'Performance summaries by course',
      },
    ],
    infoCards: [
      {
        title: 'Your role in the pipeline',
        body:  'After lecturers submit result batches, they land on your desk first. You verify academic accuracy before forwarding to the registry for the final approval step.',
      },
      {
        title: 'Returning results',
        body:  'You can return a batch to the lecturer with a comment noting what needs correcting. The lecturer must then address the issue and resubmit.',
      },
      {
        title: 'Escalation path',
        body:  'For disputes or results requiring override after approval, contact the registry. Approved results are locked and require registry- or admin-level action to change.',
      },
    ],
  },

  registry: {
    heading:    'Registry control centre',
    subheading: 'Registry',
    summary:
      'Manage student enrolment, maintain the academic catalogue, give final approval to departmentally verified results, and configure session settings.',
    accent: 'teal',
    quickActions: [
      {
        to:    '/results',
        icon:  ClipboardList,
        label: 'Approve Results',
        desc:  'HOD-verified batches awaiting sign-off',
      },
      {
        to:    '/students',
        icon:  Users,
        label: 'Students',
        desc:  'Manage enrolment and student records',
      },
      {
        to:    '/courses',
        icon:  BookOpen,
        label: 'Course Catalogue',
        desc:  'Create, edit, and assign courses',
      },
    ],
    infoCards: [
      {
        title: 'Final approval',
        body:  'Results approved here are locked and visible to students. They appear in transcript reports and cannot be modified without an admin-level override.',
      },
      {
        title: 'Academic session settings',
        body:  'Use the Settings page to set the active session, adjust credit unit limits per semester, and toggle registration and result-entry windows.',
      },
      {
        title: 'Transcript generation',
        body:  'Generate official student transcripts as PDF documents from the Reports page — formatted and ready for institutional distribution.',
      },
    ],
  },

  admin: {
    heading:    'Admin control room',
    subheading: 'Administrator',
    summary:
      'Manage staff accounts and role assignments, inspect the full system audit trail, and configure platform-wide academic settings.',
    accent: 'teal',
    quickActions: [
      {
        to:    '/users',
        icon:  UserCog,
        label: 'User Management',
        desc:  'Create and manage staff accounts',
      },
      {
        to:    '/audit-logs',
        icon:  ShieldCheck,
        label: 'Audit Trail',
        desc:  'Full log of all system-wide actions',
      },
      {
        to:    '/settings',
        icon:  Settings,
        label: 'System Configuration',
        desc:  'Session, limits, and platform settings',
      },
    ],
    infoCards: [
      {
        title: 'Role-based access',
        body:  'Five roles — Student, Lecturer, HOD, Registry, and Admin — each with distinct permissions and navigation. Roles are set at account creation and can be updated anytime.',
      },
      {
        title: 'Audit coverage',
        body:  'All high-risk actions — including logins, result approvals, user changes, PDF exports, and config updates — are logged with timestamps, actor IDs, and entity references.',
      },
      {
        title: 'System configuration',
        body:  'Use Settings to define the active academic session, open or close result-entry and registration windows, and set per-semester credit unit caps.',
      },
    ],
  },
}

/* ─── Component ──────────────────────────────────────────────────────────── */

function DashboardPage() {
  const { user } = useAuth()
  const config   = roleConfig[user?.role] || roleConfig.student

  return (
    <div className="space-y-7">

      {/* ── Hero section ── */}
      <section className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">

        {/* Main hero card */}
        <div className="relative overflow-hidden rounded-[2rem] bg-ink-950 px-7 py-8 text-white shadow-[0_20px_60px_rgba(7,17,31,0.26)] sm:px-9">
          {/* Background glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(16,121,128,0.28),_transparent_55%)]" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-teal-400">
              {config.subheading}
            </span>
            <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.06]">
              {config.heading}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-ink-200/80">
              {config.summary}
            </p>

            {/* Quick actions */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {config.quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="group flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-4 transition hover:border-teal-500/40 hover:bg-white/[0.12]"
                  >
                    <Icon
                      size={18}
                      strokeWidth={2}
                      className="text-teal-400 transition group-hover:scale-110"
                    />
                    <div>
                      <p className="text-sm font-bold text-white">{action.label}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-200/60">{action.desc}</p>
                    </div>
                    <ArrowRight
                      size={14}
                      className="mt-auto self-end text-white/30 transition group-hover:translate-x-0.5 group-hover:text-teal-400"
                    />
                  </Link>
                )
              })}
            </div>
          </div>
        </div>

        {/* Session / status sidebar card */}
        <SessionStatusCard role={user?.role} />
      </section>

      {/* ── Info cards row ── */}
      <section className="grid gap-5 lg:grid-cols-3">
        {config.infoCards.map((card) => (
          <InfoCard key={card.title} title={card.title} body={card.body} />
        ))}
      </section>
    </div>
  )
}

/* ─── Sub-components ─────────────────────────────────────────────────────── */

function SessionStatusCard({ role }) {
  const isAdmin    = role === 'admin'
  const isRegistry = role === 'registry'

  return (
    <div className="rounded-[2rem] border border-sand-200 bg-white px-6 py-7 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-ink-800/40">
        Platform status
      </p>
      <p className="mt-1 font-display text-2xl font-bold text-ink-950">2024 / 2025</p>
      <p className="mt-0.5 text-sm text-ink-800/50">Active academic session</p>

      <div className="mt-6 space-y-3">
        <StatusRow label="Course Registration" open />
        <StatusRow label="Result Entry"         open />
        <StatusRow label="Approval Workflow"    open />
      </div>

      {(isAdmin || isRegistry) ? (
        <Link
          to="/settings"
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl border border-sand-200 bg-sand-50 px-4 py-2.5 text-sm font-semibold text-ink-800 transition hover:bg-sand-100"
        >
          <Settings size={15} strokeWidth={2} />
          Manage settings
        </Link>
      ) : (
        <div className="mt-7 rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 text-center">
          <p className="text-xs text-ink-800/50">
            Contact the registry to adjust session settings.
          </p>
        </div>
      )}
    </div>
  )
}

function StatusRow({ label, open }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-ink-800">{label}</span>
      <span
        className={[
          'rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.16em]',
          open
            ? 'bg-teal-500/10 text-teal-700'
            : 'bg-sand-100 text-ink-800/50',
        ].join(' ')}
      >
        {open ? 'Open' : 'Closed'}
      </span>
    </div>
  )
}

function InfoCard({ title, body }) {
  return (
    <article className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm">
      <h3 className="font-display text-lg font-bold text-ink-950">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-ink-800/75">{body}</p>
    </article>
  )
}

export { DashboardPage }
