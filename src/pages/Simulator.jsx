import { useMemo, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'

const ANNUAL_RETURN = 0.12
const YEARS = 20

function parseInr(raw) {
  const n = Number.parseFloat(raw.replace(/[^0-9.-]/g, ''))
  return Number.isFinite(n) ? n : 0
}

const formatInr = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(n))

export default function Simulator() {
  const [investmentStr, setInvestmentStr] = useState('')
  const [withdrawalStr, setWithdrawalStr] = useState('')

  const investment = Math.max(0, parseInr(investmentStr))
  const withdrawalRaw = Math.max(0, parseInr(withdrawalStr))
  const withdrawal = Math.min(withdrawalRaw, investment)

  const { fvBefore, fvAfter, reduction } = useMemo(() => {
    const factor = Math.pow(1 + ANNUAL_RETURN, YEARS)
    const before = investment * factor
    const remaining = Math.max(0, investment - withdrawal)
    const after = remaining * factor
    return {
      fvBefore: before,
      fvAfter: after,
      reduction: before - after,
    }
  }, [investment, withdrawal])

  const withdrawalCapped = withdrawalRaw > investment && investment > 0

  const investmentSliderMax = Math.max(10000000, investment)

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Tools"
        title="Withdrawal simulator"
        description={`See how a one-time withdrawal today affects wealth in ${YEARS} years at ${ANNUAL_RETURN * 100}% annual growth (illustrative only).`}
      />

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="card p-6 sm:p-8">
          <p className="eyebrow">Interactive</p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">Inputs</h2>
          <p className="mt-2 text-[14px] text-slate-500">
            Adjust sliders or type amounts — results update live.
          </p>

          <div className="mt-8 space-y-8">
            <div>
              <div className="flex justify-between text-[13px]">
                <span className="label-fintech">Current investment</span>
                <span className="tabular-nums text-slate-300">{formatInr(investment)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={investmentSliderMax}
                step={25000}
                value={Math.min(investment, investmentSliderMax)}
                onChange={(e) => setInvestmentStr(e.target.value)}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/[0.08] accent-emerald-400 transition hover:accent-emerald-300"
                aria-label="Current investment amount"
              />
              <input
                type="text"
                inputMode="numeric"
                className="input-fintech"
                value={investmentStr}
                onChange={(e) => setInvestmentStr(e.target.value)}
                placeholder="e.g. 1000000"
                aria-label="Current investment in rupees"
              />
            </div>

            <div>
              <div className="flex justify-between text-[13px]">
                <span className="label-fintech">Withdrawal amount</span>
                <span className="tabular-nums text-slate-300">{formatInr(withdrawal)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(investment, 1)}
                step={investment > 0 ? Math.max(1, Math.round(investment / 100)) : 1}
                value={withdrawal}
                onChange={(e) => setWithdrawalStr(e.target.value)}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/[0.08] accent-amber-400 transition hover:accent-amber-300"
                aria-label="Withdrawal amount"
              />
              <input
                type="text"
                inputMode="numeric"
                className="input-fintech"
                value={withdrawalStr}
                onChange={(e) => setWithdrawalStr(e.target.value)}
                placeholder="e.g. 200000"
                aria-label="Withdrawal amount in rupees"
              />
              {withdrawalCapped && (
                <p className="mt-2 text-[12px] text-amber-400/95">
                  Withdrawal can&apos;t exceed current investment — using {formatInr(withdrawal)}.
                </p>
              )}
            </div>

            <dl className="card-muted rounded-xl px-4 py-4 text-[14px]">
              <div className="flex justify-between gap-4 text-slate-500">
                <dt>Annual return</dt>
                <dd className="font-semibold tabular-nums text-white">{ANNUAL_RETURN * 100}%</dd>
              </div>
              <div className="mt-3 flex justify-between gap-4 text-slate-500">
                <dt>Horizon</dt>
                <dd className="font-semibold tabular-nums text-white">{YEARS} years</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="card border-emerald-500/15 bg-gradient-to-br from-emerald-500/[0.07] via-white/[0.03] to-transparent p-6 sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Future value ({YEARS} yrs)
            </h2>
            <div className="mt-6 space-y-5 text-[14px]">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="text-slate-500">If nothing withdrawn</span>
                <span className="text-xl font-semibold tabular-nums text-emerald-300 transition-all duration-500">
                  {formatInr(fvBefore)}
                </span>
              </div>
              <div className="flex flex-col gap-1 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="text-slate-500">After withdrawal today</span>
                <span className="text-xl font-semibold tabular-nums text-slate-100 transition-all duration-500">
                  {formatInr(fvAfter)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/25 bg-gradient-to-br from-rose-500/[0.08] to-white/[0.02] p-6 shadow-xl shadow-black/30 ring-1 ring-rose-500/15 sm:p-8">
            <p className="text-[15px] leading-relaxed text-slate-200">
              This decision reduces your wealth by{' '}
              <span className="font-semibold tabular-nums text-rose-300">{formatInr(reduction)}</span>
              {reduction === 0 ? (
                <span className="text-slate-500"> — no withdrawal.</span>
              ) : (
                <span className="text-slate-500"> at the end of {YEARS} years (illustrative).</span>
              )}
            </p>
          </div>

          <p className="text-[12px] leading-relaxed text-slate-600">
            Assumes a single lump sum, no taxes or fees, and 12% compounded once per year. Not a
            prediction of real returns.
          </p>
        </div>
      </div>
    </div>
  )
}
