import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  CalendarCheck,
  LogOut,
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  Award,
  BookOpen,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { db } from '@/lib/db'
import type { Student, AttendanceRecord } from '@/types'
import { ProfileCard } from '@/components/ProfileCard'
import { StudentIdCard } from '@/components/StudentIdCard'
import { IdCard } from 'lucide-react'
import { FeeCard } from '@/components/FeeCard'
import { PaymentHistoryTable } from '@/components/PaymentHistoryTable'
import { DarkModeToggle } from '@/components/DarkModeToggle'
import { Skeleton } from '@/components/Skeleton'
import { Button } from '@/components/ui/button'
import { BookOpenText, KeyRound } from 'lucide-react'
import { ChangePasswordDialog } from '@/components/ChangePasswordDialog'
import type { FeeRecord, PaymentRecord } from '@/types'
import { formatDate } from '@/lib/utils'

import { Sidebar } from '@/components/Sidebar'
import { Navbar } from '@/components/Navbar'
import { BottomNav } from '@/components/BottomNav'

const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
]

type StudentTab = 'dashboard' | 'attendance' | 'quran' | 'fees'

export function StudentDashboard({ tab = 'dashboard' }: { tab?: StudentTab }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [student, setStudent] = useState<Student | null>(null)
  const [feeRecord, setFeeRecord] = useState<FeeRecord | null>(null)
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [activeMonthLabel, setActiveMonthLabel] = useState('')
  const [loading, setLoading] = useState(true)
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false)

  useEffect(() => {
    if (!user) return
    let isMounted = true

    async function loadData() {
      try {
        const [s, period, attRecords] = await Promise.all([
          db.getById(user!.id),
          db.getActiveBillingPeriod(),
          db.getStudentAttendance(user!.id),
        ])
        
        if (!isMounted) return
        setStudent(s)
        setAttendanceRecords(attRecords || [])
        setActiveMonthLabel(`${MONTHS[period.month - 1]} ${period.year}`)

        if (s) {
          const [activeRec, allRecs] = await Promise.all([
            db.getStudentFeeRecordByMonth(s.id, period.month, period.year),
            db.getStudentFeeRecords(s.id)
          ])

          if (!isMounted) return
          setFeeRecord(activeRec)

          const list: PaymentRecord[] = []
          for (const r of allRecs) {
            if (r.paidAmount > 0) {
              list.push({
                id: r.id,
                date: r.paymentDate || r.billingDate || new Date().toISOString(),
                amount: r.paidAmount,
                note: `${r.paymentMethod || 'Cash'} - ${MONTHS[r.billingMonth - 1]} ${r.billingYear}${r.remark ? ` (${r.remark})` : ''}`
              })
            }
          }

          if (s.paymentHistory) {
            const existingIds = new Set(list.map(p => p.id))
            for (const p of s.paymentHistory) {
              if (!existingIds.has(p.id)) {
                list.push(p)
              }
            }
          }

          list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          setPaymentHistory(list)
        }
      } catch (err) {
        console.error('Failed to load student dashboard data:', err)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadData()
    return () => { isMounted = false }
  }, [user])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  // Attendance metrics calculation
  const totalSessions = attendanceRecords.length
  const presentCount = attendanceRecords.filter((r) => r.status === 'Present').length
  const lateCount = attendanceRecords.filter((r) => r.status === 'Late').length
  const excusedCount = attendanceRecords.filter((r) => r.status === 'Excused').length

  const todayStr = new Date().toISOString().split('T')[0]
  const todayRecord = attendanceRecords.find((r) => r.date === todayStr)

  return (
    <div className="flex min-h-screen bg-paper dark:bg-primary-900">
      {/* Collapsible Sidebar */}
      <Sidebar />

      <div className="flex min-h-screen flex-1 flex-col overflow-x-hidden">
        {/* Navbar */}
        <Navbar 
          title={
            tab === 'attendance'
              ? 'Student Attendance'
              : tab === 'quran'
                ? 'Quran Progress'
                : tab === 'fees'
                  ? 'Fee & Payment Records'
                  : 'Student Portal'
          } 
          subtitle={
            tab === 'attendance'
              ? 'Verified QR scan timestamps and logs'
              : tab === 'quran'
                ? 'Hifz completion and Juz tracking'
                : tab === 'fees'
                  ? 'Monthly fee breakdown and receipt history'
                  : 'Attendance records, Quran progress & fee details'
          } 
        />

        <main className="flex-1 px-5 py-6 pb-24 md:px-8 md:pb-8 max-w-7xl">
          {loading ? (
            <div className="space-y-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : !student ? (
            <p className="text-center text-ink/50 py-12">Student record not found.</p>
          ) : (
            <div className="space-y-8">
              {/* Header Greeting (on main dashboard) */}
              {tab === 'dashboard' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink dark:text-primary-50">
                      Assalamu Alaikum, {student.name.split(' ')[0]}
                    </h1>
                    <p className="text-sm text-ink/55 dark:text-primary-100/55 mt-1">
                      Welcome to your Tahfeez portal. Track your daily attendance, Quran progress, and fee records.
                    </p>
                  </div>

                  {/* Today's Attendance Status Pill */}
                  <div className="flex items-center gap-3 rounded-2xl border border-primary-900/10 dark:border-primary-100/10 bg-panel dark:bg-primary-800/80 p-3.5 shadow-card shrink-0">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${todayRecord ? 'bg-primary-600/15 text-primary-600 dark:text-primary-300' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}>
                      {todayRecord ? <CheckCircle2 className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-ink/45 dark:text-primary-100/45">Today's Attendance</p>
                      <p className="text-xs font-bold text-ink dark:text-primary-50">
                        {todayRecord ? `${todayRecord.status} (${todayRecord.time})` : 'Not Scanned Yet'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION: PROFILE & ID CARD (Shown on Dashboard & Fees) */}
              {(tab === 'dashboard' || tab === 'fees') && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-start">
                  <div className="lg:col-span-2 space-y-6">
                    <ProfileCard student={student} />
                    <FeeCard student={student} feeRecord={feeRecord} monthLabel={activeMonthLabel ? `Billing Month: ${activeMonthLabel}` : undefined} />
                  </div>
                  <div className="lg:col-span-1">
                    <div className="mb-3 flex items-center gap-2">
                      <IdCard className="h-4 w-4 text-primary-600 dark:text-brass-400" />
                      <h3 className="font-display text-base font-semibold text-ink dark:text-primary-50">Digital ID Card</h3>
                    </div>
                    <StudentIdCard student={student} />
                  </div>
                </div>
              )}

              {/* ATTENDANCE SECTION (Shown on Dashboard & Attendance tab) */}
              {(tab === 'dashboard' || tab === 'attendance') && (
                <div className="card-surface p-6">
                  <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-primary-900/[0.06] dark:border-primary-100/[0.08] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-primary-700 text-brass-300 shadow-soft">
                        <CalendarCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-ink dark:text-primary-50">
                          Attendance Records
                        </h3>
                        <p className="text-xs text-ink/55 dark:text-primary-100/55">
                          Verified logs recorded via digital QR badge scans
                        </p>
                      </div>
                    </div>

                    {/* Quick stats counter */}
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl border border-primary-900/10 dark:border-primary-100/10 bg-primary-900/[0.02] dark:bg-primary-100/[0.03] px-3.5 py-1.5 text-center">
                        <p className="text-[10px] uppercase font-bold text-ink/40 dark:text-primary-100/40">Total Days</p>
                        <p className="font-mono text-base font-extrabold text-ink dark:text-primary-50">{totalSessions}</p>
                      </div>
                      <div className="rounded-xl border border-primary-600/20 bg-primary-600/10 px-3.5 py-1.5 text-center">
                        <p className="text-[10px] uppercase font-bold text-primary-700 dark:text-primary-300">Present</p>
                        <p className="font-mono text-base font-extrabold text-primary-700 dark:text-primary-300">{presentCount}</p>
                      </div>
                      {lateCount > 0 && (
                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3.5 py-1.5 text-center">
                          <p className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-300">Late</p>
                          <p className="font-mono text-base font-extrabold text-amber-700 dark:text-amber-300">{lateCount}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Attendance Table or Empty State */}
                  {attendanceRecords.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-900/[0.04] dark:bg-primary-100/[0.05] text-ink/40 dark:text-primary-100/40 mb-3">
                        <Calendar className="h-6 w-6" />
                      </div>
                      <p className="font-display text-base font-semibold text-ink dark:text-primary-50">No Attendance Records Yet</p>
                      <p className="text-xs text-ink/50 dark:text-primary-100/50 max-w-sm mt-1">
                        When Janab or a Musaed scans your Digital ID QR Code at the Tahfeez entrance, your attendance timestamps will appear here automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-primary-900/[0.06] dark:border-primary-100/[0.08] text-[11px] uppercase tracking-wider text-ink/45 dark:text-primary-100/45">
                            <th className="pb-3 font-semibold">Date</th>
                            <th className="pb-3 font-semibold">Scan Time</th>
                            <th className="pb-3 font-semibold">Status</th>
                            <th className="pb-3 font-semibold">Remarks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-primary-900/[0.04] dark:divide-primary-100/[0.06]">
                          {attendanceRecords.map((att) => (
                            <tr key={att.id} className="hover:bg-primary-900/[0.02] dark:hover:bg-primary-100/[0.02] transition-colors">
                              <td className="py-3 font-medium text-ink dark:text-primary-50">
                                {formatDate(att.date)}
                              </td>
                              <td className="py-3 font-mono text-xs text-ink/70 dark:text-primary-100/70">
                                {att.time}
                              </td>
                              <td className="py-3">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                    att.status === 'Present'
                                      ? 'bg-primary-600/15 text-primary-700 dark:text-primary-300'
                                      : att.status === 'Late'
                                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                        : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                                  }`}
                                >
                                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                  {att.status}
                                </span>
                              </td>
                              <td className="py-3 text-xs text-ink/50 dark:text-primary-100/50">
                                {att.notes || 'Verified QR Scan'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* QURAN MEMORIZATION & PERFORMANCE PROGRESS (Shown on Dashboard & Quran tab) */}
              {(tab === 'dashboard' || tab === 'quran') && (
                <div className="card-surface p-6">
                  <div className="mb-4 flex items-center justify-between border-b border-primary-900/[0.06] dark:border-primary-100/[0.08] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brass-500/15 text-brass-600 dark:text-brass-300">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-ink dark:text-primary-50">
                          Quran Memorization Progress
                        </h3>
                        <p className="text-xs text-ink/55 dark:text-primary-100/55">
                          Completed Juz ({student.completedJuz?.length || 0} of 30)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-xl bg-brass-400/15 px-3 py-1 text-xs font-bold text-brass-700 dark:text-brass-300">
                      <Award className="h-3.5 w-3.5" />
                      <span>{Math.round(((student.completedJuz?.length || 0) / 30) * 100)}% Completed</span>
                    </div>
                  </div>

                  {/* 30 Juz Grid */}
                  <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 gap-2 pt-2">
                    {Array.from({ length: 30 }, (_, i) => i + 1).map((juzNum) => {
                      const isCompleted = student.completedJuz?.includes(juzNum)
                      return (
                        <div
                          key={juzNum}
                          className={`flex flex-col items-center justify-center rounded-xl p-2 text-center border transition-all ${
                            isCompleted
                              ? 'border-brass-400/60 bg-gradient-to-br from-brass-500 to-brass-600 text-[#0C1A17] font-bold shadow-sm'
                              : 'border-primary-900/10 dark:border-primary-100/10 bg-primary-900/[0.02] dark:bg-primary-100/[0.02] text-ink/40 dark:text-primary-100/40'
                          }`}
                        >
                          <span className="text-[10px] uppercase font-semibold">Juz</span>
                          <span className="font-mono text-sm font-extrabold">{juzNum}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* PAYMENT HISTORY (Shown on Dashboard & Fees tab) */}
              {(tab === 'dashboard' || tab === 'fees') && (
                <div className="card-surface p-6">
                  <h3 className="mb-4 font-display text-base font-semibold text-ink dark:text-primary-50">Payment History</h3>
                  <PaymentHistoryTable history={paymentHistory} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      <ChangePasswordDialog 
        open={passwordDialogOpen} 
        onOpenChange={setPasswordDialogOpen} 
      />
    </div>
  )
}
