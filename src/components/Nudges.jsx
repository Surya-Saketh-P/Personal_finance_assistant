const FOOD_THRESHOLD = 3000

function IconWarning({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.008v.008H12v-.008z"
      />
    </svg>
  )
}

function IconIdea({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m0 0A6.01 6.01 0 0017.25 12a6.01 6.01 0 00-4.5-5.815m0 0A6.01 6.01 0 006.75 12a6.01 6.01 0 004.5 5.815m0 0a6.01 6.01 0 00-1.5.189M12 18.75h.008v.008H12v-.008z"
      />
    </svg>
  )
}

function formatInr(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)
}

export default function Nudges({ foodSpending, investmentSuggestion }) {
  const showFoodWarning =
    typeof foodSpending === 'number' && Number.isFinite(foodSpending) && foodSpending > FOOD_THRESHOLD
  const showInvestment =
    typeof investmentSuggestion === 'string' && investmentSuggestion.trim().length > 0
  const hasAny = showFoodWarning || showInvestment

  return (
    <section className="space-y-4" aria-label="Nudges">
      <div>
        <p className="eyebrow">Signals</p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight text-white">Nudges</h2>
      </div>
      {!hasAny ? (
        <div className="card-muted rounded-2xl border border-dashed border-white/[0.08] px-5 py-8 text-center text-[14px] leading-relaxed text-slate-500">
          No signals yet. When you add spending or portfolio data, personalized nudges can appear
          here.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {showFoodWarning && (
            <div className="card-muted flex gap-4 p-5 transition-transform duration-300 motion-safe:hover:-translate-y-0.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/20">
                <IconWarning className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-amber-100/95">Food spend is high</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">
                  {formatInr(foodSpending)} exceeds {formatInr(FOOD_THRESHOLD)}—review dining out and
                  groceries this month.
                </p>
              </div>
            </div>
          )}

          {showInvestment && (
            <div className="card-muted flex gap-4 p-5 transition-transform duration-300 motion-safe:hover:-translate-y-0.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-400 ring-1 ring-emerald-500/20">
                <IconIdea className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-white">Investment idea</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500">{investmentSuggestion}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
