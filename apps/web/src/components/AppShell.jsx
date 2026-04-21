import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  FileBarChart2,
  Building2,
  Users,
  UserCog,
  ShieldCheck,
  Settings,
  BookMarked,
  LogOut,
  GraduationCap,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const navIconMap = {
  '/dashboard': LayoutDashboard,
  '/departments': Building2,
  '/students': Users,
  '/courses': BookOpen,
  '/courses/register': BookMarked,
  '/results': ClipboardList,
  '/reports': FileBarChart2,
  '/users': UserCog,
  '/audit-logs': ShieldCheck,
  '/settings': Settings,
}

const roleLabel = {
  student: 'Student',
  lecturer: 'Lecturer',
  hod: 'Head of Dept.',
  registry: 'Registry',
  admin: 'Administrator',
}

const roleBadgeStyle = {
  student:  'bg-teal-500/10  text-teal-700  border-teal-200',
  lecturer: 'bg-amber-500/10 text-amber-800 border-amber-200',
  hod:      'bg-purple-500/10 text-purple-700 border-purple-200',
  registry: 'bg-blue-500/10  text-blue-700  border-blue-200',
  admin:    'bg-ink-950/8    text-ink-800   border-sand-200',
}

const navigationByRole = {
  student: [
    { to: '/dashboard',        label: 'Dashboard' },
    { to: '/courses',          label: 'Courses' },
    { to: '/courses/register', label: 'Register Courses' },
    { to: '/results',          label: 'Results' },
    { to: '/reports',          label: 'Reports' },
  ],
  lecturer: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/courses',   label: 'Courses' },
    { to: '/results',   label: 'Results' },
    { to: '/reports',   label: 'Reports' },
  ],
  hod: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/courses',   label: 'Courses' },
    { to: '/results',   label: 'Results' },
    { to: '/reports',   label: 'Reports' },
  ],
  registry: [
    { to: '/dashboard',    label: 'Dashboard' },
    { to: '/departments',  label: 'Departments' },
    { to: '/students',     label: 'Students' },
    { to: '/courses',      label: 'Courses' },
    { to: '/results',      label: 'Results' },
    { to: '/reports',      label: 'Reports' },
    { to: '/settings',     label: 'Settings' },
  ],
  admin: [
    { to: '/dashboard',   label: 'Dashboard' },
    { to: '/departments', label: 'Departments' },
    { to: '/students',    label: 'Students' },
    { to: '/courses',     label: 'Courses' },
    { to: '/results',     label: 'Results' },
    { to: '/reports',     label: 'Reports' },
    { to: '/users',       label: 'Users' },
    { to: '/audit-logs',  label: 'Audit Logs' },
    { to: '/settings',    label: 'Settings' },
  ],
}

function AppShell() {
  const { user, logout } = useAuth()
  const navigationItems = navigationByRole[user?.role] || navigationByRole.student
  const initials = user?.fullName
    ? user.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '??'

  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-7xl flex-col overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 shadow-[0_32px_80px_rgba(7,17,31,0.18)] backdrop-blur">

        {/* ── Header ── */}
        <header className="border-b border-sand-200 bg-white/50 px-6 py-4 sm:px-8">
          <div className="flex items-center justify-between gap-4">

            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-ink-950 text-white shadow-md">
                <GraduationCap size={20} strokeWidth={2} />
              </div>
              <div>
                <p className="font-display text-[10px] font-semibold uppercase tracking-[0.32em] text-teal-600">
                  NITT Result Platform
                </p>
                <p className="font-display text-base font-bold leading-tight text-ink-950">
                  Academic Portal
                </p>
              </div>
            </div>

            {/* User controls */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-2xl border border-sand-200 bg-sand-50 px-3 py-2">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-ink-950 font-display text-xs font-bold text-white">
                  {initials}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold leading-tight text-ink-950">{user?.fullName}</p>
                  <p className="text-[11px] leading-none text-ink-800/55">
                    {roleLabel[user?.role] || user?.role}
                  </p>
                </div>
              </div>
              <button
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl border border-sand-200 bg-white text-ink-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                onClick={logout}
                title="Log out"
                type="button"
              >
                <LogOut size={17} strokeWidth={2} />
              </button>
            </div>
          </div>
        </header>

        <div className="grid flex-1 gap-0 lg:grid-cols-[240px_minmax(0,1fr)]">

          {/* ── Sidebar ── */}
          <aside className="flex flex-col border-b border-sand-200 bg-sand-50/70 px-5 py-5 lg:border-b-0 lg:border-r">

            {/* Role badge */}
            <div
              className={[
                'mb-4 flex w-full items-center justify-center rounded-2xl border px-3 py-2 text-[11px] font-bold uppercase tracking-[0.22em]',
                roleBadgeStyle[user?.role] || roleBadgeStyle.admin,
              ].join(' ')}
            >
              {roleLabel[user?.role] || 'User'}
            </div>

            {/* Navigation */}
            <nav className="space-y-1">
              {navigationItems.map((item) => {
                const Icon = navIconMap[item.to] || LayoutDashboard
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      [
                        'flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all',
                        isActive
                          ? 'bg-ink-950 text-white shadow-[0_4px_14px_rgba(7,17,31,0.24)]'
                          : 'text-ink-800 hover:bg-white hover:shadow-sm',
                      ].join(' ')
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={16}
                          strokeWidth={isActive ? 2.5 : 2}
                          className={isActive ? 'text-teal-400' : 'text-ink-800/50'}
                        />
                        {item.label}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </nav>

            {/* Session card */}
            <div className="mt-auto pt-6">
              <div className="rounded-2xl border border-sand-200 bg-white px-4 py-4 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-ink-800/40">
                  Academic Session
                </p>
                <p className="mt-0.5 font-display text-lg font-bold text-ink-950">
                  2024 / 2025
                </p>
                <div className="mt-3 space-y-1.5">
                  <StatusDot label="Registration" active />
                  <StatusDot label="Result Entry" active />
                </div>
              </div>
            </div>
          </aside>

          {/* ── Main ── */}
          <main className="px-6 py-6 sm:px-8 sm:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

function StatusDot({ label, active }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={[
          'h-1.5 w-1.5 rounded-full flex-shrink-0',
          active ? 'bg-teal-500' : 'bg-sand-300',
        ].join(' ')}
      />
      <span className="text-xs text-ink-800/70">
        {label}{' '}
        <span className={active ? 'font-semibold text-teal-600' : 'font-semibold text-ink-800/35'}>
          {active ? 'Open' : 'Closed'}
        </span>
      </span>
    </div>
  )
}

export { AppShell }
