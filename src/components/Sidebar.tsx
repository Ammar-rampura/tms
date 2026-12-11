import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  Wallet,
  CalendarCheck,
  LineChart,
  Trophy,
  Headphones,
  ChevronsLeft,
  BookOpenText,
  LogOut,
  KeyRound,
  CreditCard,
  BookOpen,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { useState } from 'react'
import { ChangePasswordDialog } from '@/components/ChangePasswordDialog'

interface NavItem {
  to: string
  label: string
  icon: typeof LayoutDashboard
  disabled?: boolean
}

export const janabItems: NavItem[] = [
  { to: '/janab', label: 'Overview', icon: LayoutDashboard },
  { to: '/janab/students', label: 'Students', icon: Users },
  { to: '/janab/musaeden', label: 'Musaeden', icon: Headphones },
  { to: '/janab/fees', label: 'Fees', icon: Wallet },
  { to: '/janab/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/janab/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/janab/performance', label: 'Performance', icon: LineChart, disabled: true },
]

export const accountsItems: NavItem[] = [
  { to: '/accounts', label: 'Fee Collection', icon: Wallet },
]

export const studentItems: NavItem[] = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/student/quran', label: 'Quran Progress', icon: BookOpen },
  { to: '/student/fees', label: 'Fee & Payments', icon: CreditCard },
]

export function Sidebar() {
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [showPasswordDialog, setShowPasswordDialog] = useState(false)
  const items = user?.role === 'janab'
    ? janabItems
    : user?.role === 'student'
      ? studentItems
      : accountsItems

  return (
    <motion.aside
      animate={{ width: collapsed ? 84 : 256 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-brass-400/20 bg-gradient-to-b from-[#0E2420] via-[#13302A] to-[#0B1D19] text-white md:flex overflow-hidden"
    >
      <div className="flex h-20 items-center gap-3 px-5 border-b border-primary-900/[0.06] dark:border-primary-100/10">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0A1917] border border-brass-400/35 p-0.5 shadow-soft">
          <img src="/logo.png" alt="Tahfeez Logo" className="h-full w-full object-contain scale-110" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              className="overflow-hidden"
            >
              <p className="font-display text-sm font-bold leading-tight text-[#F6F4EE]">Tahfeez</p>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#D6B355]">Management System</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-4">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/janab' || item.to === '/accounts' || item.to === '/student'}
            onClick={(e) => item.disabled && e.preventDefault()}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                item.disabled
                  ? 'cursor-not-allowed text-[#A6C9C0]/40'
                  : isActive
                    ? 'bg-[#C29B3E] text-[#0C1A17] font-bold shadow-sm'
                    : 'text-[#EBF3F1] hover:bg-white/10 hover:text-white',
              )
            }
          >
            <item.icon className="h-[18px] w-[18px] shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  {item.label}
                  {item.disabled && <span className="ml-1.5 text-[10px] opacity-60">Soon</span>}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1.5 border-t border-white/10 p-3">
        <button
          onClick={() => setShowPasswordDialog(true)}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#EBF3F1] hover:bg-white/10 hover:text-white transition-colors"
        >
          <KeyRound className="h-[18px] w-[18px]" />
          {!collapsed && 'Change Password'}
        </button>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors"
        >
          <LogOut className="h-[18px] w-[18px]" />
          {!collapsed && 'Sign out'}
        </button>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#A6C9C0] hover:bg-white/10 hover:text-white transition-colors"
        >
          <motion.span animate={{ rotate: collapsed ? 180 : 0 }} className="flex">
            <ChevronsLeft className="h-[18px] w-[18px]" />
          </motion.span>
          {!collapsed && 'Collapse'}
        </button>
      </div>

      <ChangePasswordDialog
        open={showPasswordDialog}
        onOpenChange={setShowPasswordDialog}
      />
    </motion.aside>
  )
}
