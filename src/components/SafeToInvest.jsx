import { useMemo, useState } from 'react'

const EMPTY_TRANSACTIONS = []

const MS_PER_MONTH = 1000 * 60 * 60 * 24 * 30.437

const textareaClass =
  'mt-2 min-h-[128px] w-full rounded-xl border bg-white/[0.04] px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-100 outline-none transition duration-200 focus:ring-2'

function totalExpenses(tx) {
  return tx.reduce((sum, t) => (t.amount < 0 ? sum + Math.abs(t.amount) : sum), 0)
}

function monthsSpanned(tx) {
  const times = tx
    .map((t) => t.date)
    .filter((d) => Boolean(d))
    .map((d) => new Date(d).getTime())
    .filter((n) => !Number.isNaN(n))
  if (times.length === 0) return 1
  const span = Math.max(...times) - Math.min(...times)
  const m = span / MS_PER_MONTH
  return Math.max(1, m || 1)
}

function avgMonthlyExpenses(tx) {
  if (tx.length === 0) return 0
  return totalExpenses(tx) / monthsSpanned(tx)
}

function parseMoneyInput(raw) {
  const n = Number.parseFloat(raw.replace(/[^0-9.-]/g, ''))
  return Number.isFinite(n) ? n : 0
}

function formatMoney(n) {
  const abs = Math.abs(n)
  const formatted = abs.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
  const sign = n < 0 ? '−' : ''
  return `${sign}$${formatted}`
}

function normalizeTransactions(parsed) {
  if (!Array.isArray(parsed)) return []
  return parsed.map((row) => {
    const o = row
    const amount = Number(o.amount)
    return {
      amount: Number.isFinite(amount) ? amount : 0,
      date: typeof o.date === 'string' ? o.date : undefined,
    }
  })
}

export default function SafeToInvest({ initialTransactions = EMPTY_TRANSACTIONS }) {
  const [cashStr, setCashStr] = useState('')
  const [emergencyStr, setEmergencyStr] = useState('')
  const [billsStr, setBillsStr] = useState('')

  const [tx, setTx] = useState(() => initialTransactions)
  const [txJson, setTxJson] = useState(() => JSON.stringify(initialTransactions, null, 2))
  const [txJsonError, setTxJsonError] = useState(false)

  const onTxJsonChange = (value) => {
    setTxJson(value)
    try {
      const parsed = JSON.parse(value)
      setTx(normalizeTransactions(parsed))
      setTxJsonError(false)
    } catch {
      setTxJsonError(true)
    }
  }

  const cash = parseMoneyInput(cashStr)
  const emergencyFund = parseMoneyInput(emergencyStr)
  const bills = parseMoneyInput(billsStr)

  const { avgExpenses, burnRate, surplus } = useMemo(() => {
    const avg = avgMonthlyExpenses(tx)
    const burn = avg * 1.1
    const s = cash - emergencyFund - bills - burn
    return { avgExpenses: avg, burnRate: burn, surplus: s }
  }, [tx, cash, emergencyFund, bills])

  const surplusClass =
    surplus > 0 ? 'text-emerald-400' : surplus < 0 ? 'text-rose-400' : 'text-slate-200'

  return (
    <div className="card p-6 sm:p-8">
      <p className="eyebrow">Cash flow</p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">Safe to invest</h2>
      <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-slate-500">
        Surplus after reserves and a 10% buffer on average monthly expenses. Negative amounts are
        treated as spending.
      </p>

      <div className="mt-10 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Surplus
        </p>
        <p
          className={`mt-3 text-4xl font-semibold tabular-nums tracking-tight transition-colors duration-300 sm:text-5xl ${surplusClass}`}
        >
          {formatMoney(surplus)}
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        <label className="block">
          <span className="label-fintech">Cash</span>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className="input-fintech"
            value={cashStr}
            onChange={(e) => setCashStr(e.target.value)}
            aria-label="Cash"
          />
        </label>
        <label className="block">
          <span className="label-fintech">Emergency fund</span>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className="input-fintech"
            value={emergencyStr}
            onChange={(e) => setEmergencyStr(e.target.value)}
            aria-label="Emergency fund"
          />
        </label>
        <label className="block">
          <span className="label-fintech">Bills</span>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className="input-fintech"
            value={billsStr}
            onChange={(e) => setBillsStr(e.target.value)}
            aria-label="Bills"
          />
        </label>
      </div>

      <label className="mt-8 block">
        <span className="label-fintech">Transactions (JSON array)</span>
        <textarea
          className={`${textareaClass} ${
            txJsonError
              ? 'border-rose-500/50 focus:border-rose-500/60 focus:ring-rose-500/20'
              : 'border-white/10 focus:border-emerald-500/40 focus:ring-emerald-500/15'
          }`}
          value={txJson}
          onChange={(e) => onTxJsonChange(e.target.value)}
          spellCheck={false}
          aria-invalid={txJsonError}
          aria-label="Transactions as JSON array"
        />
        {txJsonError && (
          <p className="mt-2 text-[12px] text-rose-400">Invalid JSON — fix syntax to update totals.</p>
        )}
      </label>

      <dl className="mt-8 space-y-3 border-t border-white/[0.06] pt-8 text-[14px]">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Avg monthly expenses</dt>
          <dd className="font-medium tabular-nums text-slate-200">{formatMoney(avgExpenses)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Burn rate (× 1.1)</dt>
          <dd className="font-medium tabular-nums text-slate-200">{formatMoney(burnRate)}</dd>
        </div>
        <div className="flex justify-between gap-4 text-slate-500">
          <dt>Transactions used</dt>
          <dd className="tabular-nums">{tx.length}</dd>
        </div>
      </dl>
    </div>
  )
}
