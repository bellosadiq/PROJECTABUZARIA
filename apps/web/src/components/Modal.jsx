import { useEffect } from 'react'
import { X } from 'lucide-react'

/**
 * Shared modal dialog.
 *
 * Props:
 *   isOpen   {boolean}
 *   onClose  {Function}  — backdrop click, Esc, or ✕ button
 *   title    {string}
 *   size     {'sm'|'md'|'lg'|'xl'}   (default 'md')
 *   children {ReactNode}
 *
 * Layout guarantee:
 *   The card is vertically centered and capped at (100dvh - 2rem) so it
 *   never sinks off-screen. The header is pinned; only the body scrolls.
 */
function Modal({ isOpen, onClose, title, size = 'md', children }) {
  /* Lock body scroll + Escape key handler */
  useEffect(() => {
    if (!isOpen) return

    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)

    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const maxW = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }[size] ?? 'max-w-lg'

  return (
    /*
     * Full-screen overlay.
     * overflow-y-auto on the overlay lets the card scroll into view on very
     * short viewports, but max-h on the card keeps it bounded normally.
     */
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop — sits behind the card */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-ink-950/55 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Centering wrapper */}
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">

        {/* Dialog card ─ flex column, height-capped */}
        <div
          role="dialog"
          aria-modal="true"
          className={[
            'relative z-10 flex w-full flex-col',
            'max-h-[calc(100dvh-2rem)]',          /* never taller than viewport */
            'overflow-hidden',                     /* clip rounded corners */
            'rounded-[1.75rem] bg-white',
            'shadow-[0_40px_100px_rgba(7,17,31,0.3)]',
            maxW,
          ].join(' ')}
        >
          {/* ── Pinned header ────────────────────────────── */}
          <div className="flex flex-shrink-0 items-center justify-between border-b border-sand-200 px-6 py-5">
            <h2 className="font-display text-xl font-bold text-ink-950">{title}</h2>
            <button
              aria-label="Close"
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-sand-200 text-ink-700 transition hover:bg-sand-50 hover:text-ink-950"
              onClick={onClose}
              type="button"
            >
              <X size={16} strokeWidth={2.5} />
            </button>
          </div>

          {/* ── Scrollable body ───────────────────────────── */}
          {/*
           * flex-1 min-h-0 is the critical combination:
           *   flex-1  → fills remaining height inside the flex-col card
           *   min-h-0 → overrides the default min-height:auto so overflow-y-auto
           *             actually kicks in instead of the element just growing
           */}
          <div className="flex-1 overflow-y-auto px-6 py-6 min-h-0">
            {children}
          </div>
        </div>

      </div>
    </div>
  )
}

export { Modal }
