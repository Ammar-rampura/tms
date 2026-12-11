import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  Wallet,
  AlertCircle,
  UserPlus,
  BarChart3,
  Calendar,
  Moon,
  Sparkles,
  CalendarDays,
  QrCode,
  Trophy,
  ArrowUpRight,
  GraduationCap,
} from 'lucide-react'
import { useData } from '@/context/DataContext'
import { StatsCard } from '@/components/StatsCard'
import { StudentCard } from '@/components/StudentCard'
import { getMarhalaStatus } from '@/lib/quran'
import { getMisriHijriDate, getUpcomingHolidays } from '@/lib/hijri'
import { Skeleton } from '@/components/Skeleton'
import { Link } from 'react-router-dom'

export function JanabOverview() {
  const { students, loading } = useData()

  const now = useMemo(() => new Date(), [])
  const hijri = useMemo(() => getMisriHijriDate(now), [now])
  const holidays = useMemo(() => getUpcomingHolidays(now), [now])

  const gregorianFormatted = useMemo(
    () =>
      now.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    [now],
  )

  const stats = useMemo(() => {
    const collected = students.reduce((sum, s) => sum + s.paidAmount, 0)
    const pending = students.reduce((sum, s) => sum + s.dueAmount, 0)
    const expected = students.reduce((sum, s) => sum + s.monthlyFee, 0)
    const today = new Date().toDateString()
    const todayRegs = students.filter((s) => new Date(s.createdDate).toDateString() === today).length
    return { total: students.length, collected, pending, expected, todayRegs }
  }, [students])

  const recent = students.slice(0, 4)

  const hifzBreakdown = useMemo(() => {
    const counts = { Completed: 0, Pending: 0, 'Not Started': 0 }
    students.forEach((s) => (counts[getMarhalaStatus(s.completedJuz).type] += 1))
    return counts
  }, [students])

  const programBreakdown = useMemo(() => {
    const counts = { Tahfeez: 0, Taiseer: 0, Atfaal: 0 }
    students.forEach((s) => {
      if (s.program in counts) {
        counts[s.program as keyof typeof counts] += 1
      }
    })
    return counts
  }, [students])

  const collectionPct = stats.expected ? Math.min(100, Math.round((stats.collected / stats.expected) * 100)) : 0

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner with Gregorian Date, Misri Hijri Date & Ramadan Mode */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-brass-400/25 bg-gradient-to-br from-[#102723] via-[#173832] to-[#0D211D] p-6 text-white shadow-card"
      >
        <div className="arch-motif pointer-events-none absolute inset-0 text-white/[0.04]" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass-400/35 bg-brass-500/15 px-3 py-1 text-xs font-semibold text-brass-200">
                <Moon className="h-3.5 w-3.5 text-brass-300" />
                {hijri.formatted}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                <Calendar className="h-3.5 w-3.5 text-brass-300" />
                {gregorianFormatted}
              </span>
              {hijri.isRamadan && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Ramadan Mode Active
                </span>
              )}
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Tahfeez-ul-Quran Overview
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-primary-100/75">
                Live institutional snapshot — track students, fee collection, Hifz milestones, and upcoming holidays.
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
            <Link
              to="/janab/attendance"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-brass-400/35 bg-brass-500 px-3.5 py-2.5 text-xs font-bold text-[#0C1A17] transition-colors hover:bg-brass-400"
            >
              <QrCode className="h-4 w-4" />
              <span>Attendance</span>
            </Link>
            <Link
              to="/janab/fees"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Wallet className="h-4 w-4 text-brass-300" />
              <span>Manage Fees</span>
            </Link>
            <Link
              to="/janab/students"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Users className="h-4 w-4 text-brass-300" />
              <span>Students</span>
            </Link>
            <Link
              to="/janab/leaderboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Trophy className="h-4 w-4 text-brass-300" />
              <span>Leaderboard</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Total Students" value={stats.total} icon={Users} tone="primary" index={0} />
        <StatsCard label="Collected Fees" value={stats.collected} prefix="₹" icon={Wallet} tone="brass" index={1} />
        <StatsCard label="Pending Fees" value={stats.pending} prefix="₹" icon={AlertCircle} tone="neutral" index={2} />
        <StatsCard label="Today's Registrations" value={stats.todayRegs} icon={UserPlus} tone="primary" index={3} />
      </div>

      {/* Main Analytics & Holidays Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Hifz Progress + Program Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card-surface p-6 xl:col-span-2 space-y-6"
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary-500" />
                <h3 className="font-display text-base font-semibold text-ink dark:text-primary-50">
                  Hifz Progress Breakdown
                </h3>
              </div>
              <span className="text-xs font-medium text-ink/45 dark:text-primary-100/45">
                {stats.total} Total Students
              </span>
            </div>
            <div className="space-y-3.5">
              {(['Completed', 'Pending', 'Not Started'] as const).map((key) => {
                const value = hifzBreakdown[key]
                const pct = stats.total ? Math.round((value / stats.total) * 100) : 0
                return (
                  <div key={key}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-medium text-ink/75 dark:text-primary-100/75">{key}</span>
                      <span className="font-mono font-semibold text-ink dark:text-primary-50">
                        {value} <span className="text-xs text-ink/45 dark:text-primary-100/45">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-primary-900/[0.06] dark:bg-primary-100/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="h-full rounded-full bg-gradient-to-r from-primary-600 to-brass-400"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Program Distribution */}
          <div className="border-t border-primary-900/[0.06] pt-5 dark:border-primary-100/[0.08]">
            <div className="mb-3 flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-brass-500" />
              <h4 className="font-display text-sm font-semibold text-ink dark:text-primary-50">
                Enrollment by Program
              </h4>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['Tahfeez', 'Taiseer', 'Atfaal'] as const).map((prog) => (
                <div
                  key={prog}
                  className="rounded-xl border border-primary-900/[0.06] bg-primary-900/[0.02] p-3 text-center dark:border-primary-100/10 dark:bg-primary-100/[0.03]"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/50 dark:text-primary-100/50">
                    {prog}
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-ink dark:text-primary-50">
                    {programBreakdown[prog]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right Column: Collection Rate + Upcoming Holidays */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-surface flex flex-col justify-between p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-ink dark:text-primary-50">Collection Rate</h3>
                <p className="mt-0.5 text-xs text-ink/50 dark:text-primary-100/50">Of total expected monthly fee</p>
              </div>
              <Link
                to="/janab/fees"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brass-600 hover:underline dark:text-brass-300"
              >
                Fees <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="my-4 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold text-primary-600 dark:text-primary-300">
                {collectionPct}%
              </span>
              <span className="text-xs text-ink/50 dark:text-primary-100/50">collected</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-primary-900/[0.06] dark:bg-primary-100/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${collectionPct}%` }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="h-full rounded-full bg-gradient-to-r from-brass-500 to-primary-500"
              />
            </div>
          </motion.div>

          {/* Upcoming Public Holidays (No Miqaats) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card-surface p-5"
          >
            <div className="mb-3.5 flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-brass-500" />
              <h3 className="font-display text-base font-semibold text-ink dark:text-primary-50">
                Upcoming Holidays
              </h3>
            </div>
            <div className="space-y-2.5">
              {holidays.map((h) => (
                <div
                  key={h.name}
                  className="flex items-center justify-between rounded-xl border border-primary-900/[0.06] bg-primary-900/[0.02] px-3 py-2 text-xs dark:border-primary-100/10 dark:bg-primary-100/[0.03]"
                >
                  <div>
                    <p className="font-semibold text-ink dark:text-primary-50">{h.name}</p>
                    <p className="text-[11px] text-ink/50 dark:text-primary-100/50">{h.dateLabel}</p>
                  </div>
                  <span className="rounded-full bg-brass-500/15 px-2.5 py-0.5 text-[11px] font-bold text-brass-700 dark:text-brass-300">
                    {h.daysLeft === 0 ? 'Today' : `${h.daysLeft}d`}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Recent Students */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-ink dark:text-primary-50">Recent Students</h3>
          <Link to="/janab/students" className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-300">
            See all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recent.map((s) => (
            <StudentCard key={s.id} student={s} />
          ))}
        </div>
      </div>
    </div>
  )
}
