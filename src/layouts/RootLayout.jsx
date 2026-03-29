import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const nav = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/upload', label: 'Upload' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/simulator', label: 'Simulator' },
]

function MenuIcon({ open }) {
  return (
    <svg
      className="h-6 w-6"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
    >
      {open ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
      )}
    </svg>
  )
}

export default function RootLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const linkClass = ({ isActive }) =>
    [
      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all duration-200 ease-out',
      isActive
        ? 'bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 text-emerald-200 shadow-sm shadow-emerald-500/10 ring-1 ring-emerald-500/25'
        : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-100',
    ].join(' ')

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <header className="flex items-center justify-between border-b border-white/[0.06] bg-zinc-950/80 px-5 py-4 backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-sm font-bold tracking-tight text-zinc-950 shadow-lg shadow-emerald-500/25">
            FA
          </span>
          <div>
            <span className="block font-semibold tracking-tight text-white">Fin Advisor</span>
            <span className="text-[11px] text-slate-500">Hackathon demo</span>
          </div>
        </div>
        <button
          type="button"
          className="rounded-xl p-2.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          <MenuIcon open={mobileOpen} />
        </button>
      </header>

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm transition-opacity duration-300 md:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={[
          'fixed bottom-0 left-0 top-20 z-50 w-[17rem] border-r border-white/[0.06] bg-zinc-950/95 shadow-2xl shadow-black/50 backdrop-blur-2xl transition-transform duration-300 ease-out md:static md:top-auto md:min-h-screen md:w-64 md:translate-x-0 md:shadow-none',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        ].join(' ')}
      >
        <div className="hidden items-center gap-3 border-b border-white/[0.06] px-6 py-8 md:flex">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-sm font-bold tracking-tight text-zinc-950 shadow-lg shadow-emerald-500/30">
            FA
          </span>
          <div>
            <p className="font-semibold tracking-tight text-white">Fin Advisor</p>
            <p className="text-[12px] text-slate-500">Wealth overview</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1 p-4 pt-8 md:pt-6">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end === true}
              className={linkClass}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 hidden border-t border-white/[0.05] p-5 md:block">
          <p className="text-[11px] leading-relaxed text-slate-600">
            Demo · Not financial advice
          </p>
        </div>
      </aside>

      <main className="relative flex min-h-0 flex-1 flex-col">
        <div className="app-shell">
          <div key={location.pathname} className="animate-page-enter">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}
