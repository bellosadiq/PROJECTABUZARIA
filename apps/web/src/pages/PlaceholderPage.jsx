function PlaceholderPage({ title, description }) {
  return (
    <section className="rounded-[2rem] border border-sand-200 bg-white px-6 py-8 shadow-sm">
      <p className="text-sm uppercase tracking-[0.3em] text-teal-500">Roadmap</p>
      <h2 className="mt-4 font-display text-3xl font-bold text-ink-950">{title}</h2>
      <p className="mt-4 max-w-2xl text-base leading-7 text-ink-800">{description}</p>
    </section>
  )
}

export { PlaceholderPage }
