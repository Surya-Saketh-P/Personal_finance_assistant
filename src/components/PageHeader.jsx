export default function PageHeader({ title, description, eyebrow = 'Overview' }) {
  return (
    <header className="animate-fade-in-up max-w-2xl space-y-3">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-[2rem] sm:leading-tight">
        {title}
      </h1>
      {description && (
        <p className="text-base leading-relaxed text-slate-400 md:text-[15px]">{description}</p>
      )}
    </header>
  )
}
