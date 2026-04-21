import { useEffect, useState } from 'react'
import { apiRequest, getAuthHeaders } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const emptyForm = {
  activeSession: '',
  maxCreditUnitPerSemester: '24',
  registrationOpen: true,
  resultEntryOpen: true,
}

const inputClassName =
  'w-full rounded-2xl border border-sand-200 bg-sand-50 px-4 py-3 outline-none transition focus:border-teal-500 focus:bg-white'

function SettingsPage() {
  const { token, user } = useAuth()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const canManageSettings = ['registry', 'admin'].includes(user?.role)

  useEffect(() => {
    async function loadConfig() {
      if (!token || !canManageSettings) {
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setError('')

      try {
        const payload = await apiRequest('/system-config', {
          headers: getAuthHeaders(token),
        })

        setForm({
          activeSession: payload.config.activeSession,
          maxCreditUnitPerSemester: String(payload.config.maxCreditUnitPerSemester),
          registrationOpen: payload.config.registrationOpen,
          resultEntryOpen: payload.config.resultEntryOpen,
        })
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadConfig()
  }, [canManageSettings, token])

  if (!canManageSettings) {
    return (
      <section className="rounded-[2rem] border border-sand-200 bg-white px-6 py-8 shadow-sm">
        <h2 className="font-display text-3xl font-bold text-ink-950">
          Settings are reserved for registry and admin users
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-ink-800">
          This workspace controls the active academic session, credit limit, and the
          registration and result-entry windows.
        </p>
      </section>
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setErrors({})
    setIsSubmitting(true)

    try {
      const payload = await apiRequest('/system-config', {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(form),
      })

      setForm({
        activeSession: payload.config.activeSession,
        maxCreditUnitPerSemester: String(payload.config.maxCreditUnitPerSemester),
        registrationOpen: payload.config.registrationOpen,
        resultEntryOpen: payload.config.resultEntryOpen,
      })
      setNotice('Academic settings updated successfully.')
    } catch (requestError) {
      if (requestError.details) {
        setErrors(requestError.details)
      } else {
        setError(requestError.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-teal-500">Configuration</p>
        <h2 className="mt-3 font-display text-4xl font-bold text-ink-950">
          Academic session settings
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-ink-800">
          Registry and admin users can now control the active session, credit cap, and
          whether registration or result entry is currently open.
        </p>
      </div>

      {isLoading ? <PanelMessage message="Loading current settings..." /> : null}
      {error ? <PanelMessage message={error} tone="error" /> : null}
      {notice ? <PanelMessage message={notice} tone="success" /> : null}

      {!isLoading ? (
        <form
          className="rounded-[1.75rem] border border-sand-200 bg-white px-5 py-6 shadow-sm"
          onSubmit={handleSubmit}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Active session"
              error={errors.activeSession}
              input={
                <input
                  className={inputClassName}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, activeSession: event.target.value }))
                  }
                  placeholder="2026/2027"
                  value={form.activeSession}
                />
              }
            />
            <Field
              label="Maximum credit units per semester"
              error={errors.maxCreditUnitPerSemester}
              input={
                <input
                  className={inputClassName}
                  min="1"
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      maxCreditUnitPerSemester: event.target.value,
                    }))
                  }
                  type="number"
                  value={form.maxCreditUnitPerSemester}
                />
              }
            />
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <ToggleCard
              checked={form.registrationOpen}
              description="Students can add or drop courses in the current session."
              label="Registration window"
              onChange={(value) =>
                setForm((current) => ({ ...current, registrationOpen: value }))
              }
            />
            <ToggleCard
              checked={form.resultEntryOpen}
              description="Lecturers can save and submit course result sheets."
              label="Result entry window"
              onChange={(value) =>
                setForm((current) => ({ ...current, resultEntryOpen: value }))
              }
            />
          </div>

          <button
            className="mt-6 rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Saving...' : 'Save settings'}
          </button>
        </form>
      ) : null}
    </section>
  )
}

function Field({ label, input, error }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-ink-900">{label}</span>
      {input}
      {error ? <span className="mt-2 block text-sm text-red-600">{error}</span> : null}
    </label>
  )
}

function ToggleCard({ checked, description, label, onChange }) {
  return (
    <div className="rounded-[1.5rem] border border-sand-200 bg-sand-50 px-5 py-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-ink-950">{label}</h3>
          <p className="mt-2 text-sm leading-6 text-ink-800">{description}</p>
        </div>
        <button
          aria-pressed={checked}
          className={[
            'rounded-full px-4 py-2 text-sm font-semibold transition',
            checked ? 'bg-emerald-500 text-white' : 'bg-white text-ink-900',
          ].join(' ')}
          onClick={() => onChange(!checked)}
          type="button"
        >
          {checked ? 'Open' : 'Closed'}
        </button>
      </div>
    </div>
  )
}

function PanelMessage({ message, tone = 'default' }) {
  const className =
    tone === 'error'
      ? 'border-red-200 bg-red-50 text-red-700'
      : tone === 'success'
        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
        : 'border-sand-200 bg-white text-ink-800'

  return (
    <div className={`rounded-[1.5rem] border px-5 py-4 text-sm shadow-sm ${className}`}>
      {message}
    </div>
  )
}

export { SettingsPage }
