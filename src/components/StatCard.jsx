export default function StatCard({
  title,
  value,
  change,
  positive = true,
  subtitle,
}) {
  return (
    <div className="card card-hover group p-6 motion-safe:hover:-translate-y-0.5">
      <p className="text-[13px] font-medium tracking-wide text-slate-500">{title}</p>
      <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-white sm:text-[1.75rem]">
        {value}
      </p>
      {change && (
        <p
          className={
            positive ? 'mt-2 text-[13px] font-medium text-emerald-400/95' : 'mt-2 text-[13px] font-medium text-rose-400/95'
          }
        >
          {change}
        </p>
      )}
      {subtitle && <p className="mt-3 text-[12px] leading-snug text-slate-600">{subtitle}</p>}
    </div>
  )
}
