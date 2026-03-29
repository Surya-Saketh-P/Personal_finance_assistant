import Nudges from '../components/Nudges.jsx'
import PageHeader from '../components/PageHeader.jsx'
import SafeToInvest from '../components/SafeToInvest.jsx'
import StatCard from '../components/StatCard.jsx'

export default function Dashboard() {
  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Dashboard"
        title="Your financial snapshot"
        description="Balances, allocation, and signals will appear here when you connect data or enter amounts below."
      />

      <SafeToInvest />

      <Nudges />

      <div className="grid animate-stagger gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Net worth"
          value="—"
          subtitle="Connect accounts to populate"
        />
        <StatCard
          title="Cash & equivalents"
          value="—"
          subtitle="Connect accounts to populate"
        />
        <StatCard
          title="Investments"
          value="—"
          subtitle="Connect accounts to populate"
        />
        <StatCard
          title="Monthly spend"
          value="—"
          positive={false}
          subtitle="Rolling 30 days once linked"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold tracking-tight text-white">Allocation</h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-slate-500">Model portfolio mix</p>
          <p className="mt-8 rounded-xl border border-dashed border-white/[0.08] bg-white/[0.02] px-5 py-10 text-center text-[14px] leading-relaxed text-slate-500">
            No allocation data yet. Link a portfolio or add holdings to see your mix.
          </p>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold tracking-tight text-white">Recent activity</h2>
          <p className="mt-1.5 text-[14px] text-slate-500">Latest transactions</p>
          <p className="mt-6 rounded-xl border border-dashed border-white/[0.08] bg-white/[0.02] px-4 py-8 text-center text-[13px] leading-relaxed text-slate-500">
            No recent transactions. Upload statements or connect accounts to populate this list.
          </p>
        </div>
      </div>
    </div>
  )
}
