import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md rounded-[2rem] border border-sand-200 bg-white px-8 py-10 text-center shadow-xl">
        <p className="font-display text-sm uppercase tracking-[0.3em] text-teal-500">404</p>
        <h1 className="mt-4 font-display text-4xl font-bold text-ink-950">
          That page is not available
        </h1>
        <p className="mt-4 text-base text-ink-800">
          The route has not been built yet or the address is incorrect.
        </p>
        <Link
          className="mt-6 inline-flex rounded-full bg-ink-950 px-5 py-3 font-semibold text-white transition hover:bg-ink-800"
          to="/dashboard"
        >
          Return to dashboard
        </Link>
      </div>
    </div>
  )
}

export { NotFoundPage }

