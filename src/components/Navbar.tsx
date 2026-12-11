import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { DarkModeToggle } from './DarkModeToggle'
import { useAuth } from '@/context/AuthContext'
import { initials } from '@/lib/utils'

const ROOT_PATHS = new Set(['/janab', '/student', '/accounts', '/musaeden'])

export function Navbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const showBack = !ROOT_PATHS.has(location.pathname.replace(/\/+$/, ''))

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-primary-900/[0.06] dark:border-primary-100/10 bg-paper/70 dark:bg-primary-900/60 px-5 backdrop-blur-xl md:px-8">
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary-900/10 dark:border-primary-100/15 bg-panel/70 dark:bg-primary-800/60 text-ink/70 hover:text-ink hover:bg-primary-900/[0.05] dark:text-primary-100/80 dark:hover:text-primary-50 dark:hover:bg-primary-100/10 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div>
          <h1 className="font-display text-xl font-semibold text-ink dark:text-primary-50 md:text-2xl">{title}</h1>
          {subtitle && <p className="text-sm text-ink/50 dark:text-primary-100/50">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <DarkModeToggle />
        <div className="flex items-center gap-2.5 rounded-full border border-brass-500/25 bg-panel/90 dark:bg-primary-800/80 py-1 pl-1 pr-3.5 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#173832] to-[#0E2420] border border-brass-400/40 text-xs font-bold text-brass-300">
            {user?.role === 'janab' ? 'J' : user ? initials(user.name.replace(/[()]/g, '')) : ''}
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-xs font-bold text-ink dark:text-primary-50">{user?.name}</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-brass-600 dark:text-brass-300/80">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
