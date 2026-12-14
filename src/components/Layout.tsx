import type { ReactNode } from 'react'
import {
  BarChart3,
  CalendarDays,
  Link2,
  Menu,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import { useApp } from '../store'
import { cn, Mark } from './ui'

interface NavItem {
  to: string
  label: string
  icon: typeof CalendarDays
  also?: string[]
}

export const NAV: NavItem[] = [
  { to: '/', label: 'Agenda', icon: CalendarDays },
  { to: '/clientes', label: 'Clientes', icon: Users },
  { to: '/servicos', label: 'Serviços', icon: Sparkles },
  { to: '/financeiro', label: 'Financeiro', icon: Wallet },
  { to: '/relatorios', label: 'Relatórios', icon: BarChart3 },
  { to: '/mais', label: 'Mais', icon: Menu },
]

const BOTTOM = ['/', '/clientes', '/servicos', '/financeiro', '/mais']

const isActive = (item: NavItem, route: string) => {
  if (item.to === '/') return route === '/'
  if (item.to === '/mais') return route.startsWith('/mais') || route.startsWith('/relatorios')
  return route.startsWith(item.to)
}

export function navigate(to: string) {
  if (window.location.hash !== `#${to}`) window.location.hash = to
  window.scrollTo({ top: 0 })
}

export default function Layout({
  route,
  children,
}: {
  route: string
  children: ReactNode
}) {
  const { data } = useApp()
  const { businessName, proName } = data.settings

  return (
    <div className="min-h-dvh">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-black/5 bg-white/70 px-4 py-6 backdrop-blur-xl lg:flex">
        <div className="flex items-center gap-3 px-2">
          <Mark className="h-11 w-11" />
          <div className="min-w-0">
            <div className="truncate font-display text-[17px] leading-tight text-ink">
              {businessName}
            </div>
            <div className="text-[11.5px] text-ink/50">Painel de {proName}</div>
          </div>
        </div>

        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((item) => {
            const active = isActive(item, route)
            const Icon = item.icon
            return (
              <button
                key={item.to}
                onClick={() => navigate(item.to)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-[14px] font-medium transition',
                  active
                    ? 'bg-rose-600 text-white shadow-[0_10px_24px_-12px_rgba(176,70,106,0.9)]'
                    : 'text-ink/60 hover:bg-rose-50 hover:text-ink',
                )}
              >
                <Icon size={18} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <button
            onClick={() => navigate('/agendar')}
            className="flex w-full items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50/70 px-3.5 py-3 text-left transition hover:bg-rose-100/70"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-rose-600 shadow-sm">
              <Link2 size={17} />
            </span>
            <span>
              <span className="block text-[13px] font-semibold text-ink">Página de agendamento</span>
              <span className="block text-[11.5px] text-ink/50">Link para as clientes</span>
            </span>
          </button>
          <p className="px-2 text-[11px] leading-relaxed text-ink/40">
            Seus dados ficam salvos neste aparelho. Faça backup em “Mais”.
          </p>
        </div>
      </aside>

      {/* Topbar mobile */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-black/[0.04] bg-cream/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <Mark className="h-8 w-8" />
          <span className="truncate font-display text-[16px] text-ink">{businessName}</span>
        </div>
        <button
          onClick={() => navigate('/agendar')}
          aria-label="Abrir página de agendamento"
          className="flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[12px] font-medium text-rose-700 shadow-sm ring-1 ring-black/5"
        >
          <Link2 size={14} />
          Agendar
        </button>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-3xl px-4 pb-32 pt-4 sm:px-6 lg:max-w-4xl lg:pb-12 lg:pt-8">
          {children}
        </div>
      </main>

      {/* Bottom nav mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-stretch justify-around px-2">
          {NAV.filter((n) => BOTTOM.includes(n.to)).map((item) => {
            const active = isActive(item, route)
            const Icon = item.icon
            return (
              <button
                key={item.to}
                onClick={() => navigate(item.to)}
                className={cn(
                  'relative flex flex-1 flex-col items-center gap-0.5 pb-2 pt-2.5 text-[10.5px] font-medium transition',
                  active ? 'text-rose-700' : 'text-ink/45',
                )}
              >
                <span
                  className={cn(
                    'grid h-7 w-12 place-items-center rounded-full transition',
                    active && 'bg-rose-50',
                  )}
                >
                  <Icon size={20} strokeWidth={active ? 2.3 : 1.9} />
                </span>
                {item.label}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
