import { useState } from 'react'

const INSIGHTS_URL = '/api/insights'

export default function PortfolioForm() {
  const [stockName, setStockName] = useState('')
  const [amountStr, setAmountStr] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const analyze = async () => {
    setError(null)
    setResult(null)
    const trimmed = stockName.trim()
    if (!trimmed) {
      setError('Enter a stock or ETF name.')
      return
    }
    const amount = Number.parseFloat(amountStr.replace(/[^0-9.-]/g, ''))
    if (!Number.isFinite(amount) || amount < 0) {
      setError('Enter a valid amount invested (0 or more).')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(INSIGHTS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stockName: trimmed,
          amountInvested: amount,
        }),
      })
      const text = await res.text()
      let data
      try {
        data = text ? JSON.parse(text) : null
      } catch {
        if (!res.ok) throw new Error(text || `Request failed (${res.status})`)
        throw new Error('Response was not valid JSON')
      }
      if (!res.ok) {
        const msg =
          typeof data === 'object' && data !== null && 'message' in data
            ? String(data.message)
            : `Request failed (${res.status})`
        throw new Error(msg)
      }
      if (
        !data ||
        typeof data !== 'object' ||
        typeof data.risk !== 'string' ||
        typeof data.suggestion !== 'string'
      ) {
        throw new Error('Unexpected response shape')
      }
      setResult({ risk: data.risk, suggestion: data.suggestion })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="card p-6 sm:p-8">
        <p className="eyebrow">Analysis</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">Position</h2>
        <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-slate-500">
          One holding — we’ll ask the model for a single risk and one suggestion.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <label className="block">
            <span className="label-fintech">Stock name</span>
            <input
              type="text"
              className="input-fintech"
              value={stockName}
              onChange={(e) => setStockName(e.target.value)}
              placeholder="e.g. VTI"
              autoComplete="off"
              aria-label="Stock name"
            />
          </label>
          <label className="block">
            <span className="label-fintech">Amount invested ($)</span>
            <input
              type="text"
              inputMode="decimal"
              className="input-fintech"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="e.g. 5000"
              autoComplete="off"
              aria-label="Amount invested in dollars"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => void analyze()}
          disabled={loading}
          className="btn-primary mt-8 min-w-[8rem]"
        >
          {loading ? 'Analyzing…' : 'Analyze'}
        </button>

        {error && (
          <p className="mt-5 text-[14px] text-rose-400" role="alert">
            {error}
          </p>
        )}
      </div>

      {result && (
        <div className="animate-fade-in-up overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/[0.08] via-slate-900/80 to-slate-950 p-6 shadow-2xl shadow-black/40 ring-1 ring-emerald-500/15 sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-400/90">
            Insights
          </p>
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-[13px] font-semibold uppercase tracking-wide text-amber-200/90">
                Risk
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-200">{result.risk}</p>
            </div>
            <div className="border-t border-white/[0.06] pt-6">
              <h3 className="text-[13px] font-semibold uppercase tracking-wide text-emerald-300/95">
                Suggestion
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-200">{result.suggestion}</p>
            </div>
          </div>
          <p className="mt-8 text-[12px] leading-relaxed text-slate-600">
            Educational only — not personalized investment advice.
          </p>
        </div>
      )}
    </div>
  )
}
