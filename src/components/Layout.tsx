import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { History, LayoutGrid, UserRound, type LucideIcon } from 'lucide-react'
import { InstallBanner } from './InstallBanner'
import { Logo } from './ui'

type Item = { to: string; label: string; icon: LucideIcon; end?: boolean }

const items: Item[] = [
  { to: '/', label: 'Desafio', icon: LayoutGrid, end: true },
  { to: '/historico', label: 'Histórico', icon: History },
  { to: '/perfil', label: 'Perfil', icon: UserRound },
]

export function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-zinc-200/70 bg-zinc-50/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <Link to="/" aria-label="Início">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-zinc-900 shadow-card'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-12">
        {pathname !== '/perfil' && <InstallBanner className="mb-5" />}
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 px-4 pb-[max(env(safe-area-inset-bottom),12px)] md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around rounded-2xl border border-zinc-200/80 bg-white/90 p-1.5 shadow-float backdrop-blur-xl">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors ${
                  isActive ? 'bg-zinc-900 text-white' : 'text-zinc-500'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
