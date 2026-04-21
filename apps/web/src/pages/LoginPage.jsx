import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { GraduationCap, ShieldCheck, GitMerge, ClipboardCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

function LoginPage() {
  const location  = useLocation()
  const navigate  = useNavigate()
  const { isAuthenticated, login } = useAuth()
  const [form, setForm]             = useState({ identifier: '', password: '' })
  const [errors, setErrors]         = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrors({})
    setIsSubmitting(true)
    try {
      await login(form)
      const nextPath = location.state?.from?.pathname || '/dashboard'
      navigate(nextPath, { replace: true })
    } catch (error) {
      setErrors(error.details || { form: error.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(16,121,128,0.24),_transparent_38%),radial-gradient(ellipse_at_bottom_right,_rgba(208,163,77,0.16),_transparent_42%),linear-gradient(145deg,_#07111f_0%,_#0e1b2d_55%,_#122f47_100%)]" />
      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-stretch overflow-hidden rounded-[2rem] border border-white/10 shadow-[0_40px_120px_rgba(7,17,31,0.5)] lg:grid-cols-[1.2fr_0.8fr]">

        {/* ── Left hero panel ── */}
        <section className="flex flex-col justify-between bg-white/[0.04] p-8 text-white backdrop-blur-sm sm:p-10 lg:p-14">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/20 ring-1 ring-teal-400/30">
                <GraduationCap size={22} strokeWidth={2} className="text-teal-300" />
              </div>
              <span className="font-display text-sm font-bold uppercase tracking-[0.24em] text-white/60">
                NITT Result Platform
              </span>
            </div>

            {/* Headline */}
            <h1 className="mt-10 max-w-lg font-display text-5xl font-extrabold leading-[1.05] sm:text-[3.4rem]">
              Academic results,{' '}
              <span className="text-teal-400">approved</span> and{' '}
              <span className="text-gold-400">secured.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/60">
              A role-based platform built for Nigerian tertiary institutions — manage
              results, course registrations, and transcripts within a structured
              multi-stage approval workflow.
            </p>
          </div>

          {/* Feature cards */}
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            <FeatureCard
              icon={<ShieldCheck size={18} strokeWidth={2} className="text-teal-400" />}
              label="5 Roles"
              sub="Full RBAC model"
            />
            <FeatureCard
              icon={<GitMerge size={18} strokeWidth={2} className="text-gold-400" />}
              label="4-Stage Flow"
              sub="Draft to approval"
            />
            <FeatureCard
              icon={<ClipboardCheck size={18} strokeWidth={2} className="text-white/60" />}
              label="Audit Trail"
              sub="Every action logged"
            />
          </div>
        </section>

        {/* ── Right form panel ── */}
        <section className="flex items-center bg-white p-7 sm:p-10">
          <div className="w-full">
            <div className="mb-8">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.32em] text-teal-500">
                Sign in
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-ink-950">
                Continue to your workspace
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-800/55">
                Enter your username or matric number and password to sign in.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <Field label="Username or matric number" error={errors.identifier}>
                <input
                  autoComplete="username"
                  className={inputCls}
                  onChange={(event) => updateField('identifier', event.target.value)}
                  placeholder="e.g. jsmith or NITT/CSC/2024/0001"
                  value={form.identifier}
                />
              </Field>

              <Field label="Password" error={errors.password}>
                <input
                  autoComplete="current-password"
                  className={inputCls}
                  onChange={(event) => updateField('password', event.target.value)}
                  placeholder="Enter your password"
                  type="password"
                  value={form.password}
                />
              </Field>

              {errors.form ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errors.form}
                </div>
              ) : null}

              <button
                className="w-full rounded-2xl bg-ink-950 px-4 py-3.5 font-display font-bold text-white shadow-[0_4px_20px_rgba(7,17,31,0.22)] transition hover:bg-ink-800 hover:shadow-[0_6px_28px_rgba(7,17,31,0.28)] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? 'Signing in…' : 'Open dashboard →'}
              </button>
            </form>

            {/* Dev hint */}
            <details className="mt-7">
              <summary className="cursor-pointer select-none text-xs text-ink-800/35 transition hover:text-ink-800/60">
                Development credentials
              </summary>
              <div className="mt-2 rounded-xl bg-sand-50 px-3 py-2.5 text-xs text-ink-800/65">
                Default seed:{' '}
                <span className="font-semibold text-ink-950">admin</span>
                {' / '}
                <span className="font-semibold text-ink-950">ChangeMe123!</span>
              </div>
            </details>
          </div>
        </section>
      </div>
    </div>
  )
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink-900">{label}</span>
      {children}
      {error ? <span className="mt-1.5 block text-sm text-red-600">{error}</span> : null}
    </label>
  )
}

function FeatureCard({ icon, label, sub }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-4">
      <div className="mb-3">{icon}</div>
      <p className="font-display text-lg font-bold leading-tight">{label}</p>
      <p className="mt-0.5 text-sm text-white/50">{sub}</p>
    </div>
  )
}

const inputCls =
  'w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white focus:shadow-[0_0_0_3px_rgba(16,121,128,0.1)]'

export { LoginPage }
