import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Wallet, IndianRupee, Users, Download, AlertTriangle, AlertCircle, Filter, MessageCircle } from 'lucide-react'
import { exportToCsv } from '@/lib/export'
import { SearchBar } from '@/components/SearchBar'
import { FeeStatusBadge } from '@/components/StatusBadge'
import { StatsCard } from '@/components/StatsCard'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Skeleton } from '@/components/Skeleton'
import { formatCurrency } from '@/lib/utils'
import type { FeeRecord } from '@/types'
import { toast } from 'sonner'
import { db } from '@/lib/db'
import { useData } from '@/context/DataContext'

const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
]

export function JanabFees() {
  const { students } = useData()
  const [query, setQuery] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'due' | 'paid' | 'partial' | 'skipped'>('all')
  const [records, setRecords] = useState<FeeRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [collectionStats, setCollectionStats] = useState({ today: 0, monthly: 0, total: 0 })
  
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  const [active, setActive] = useState<FeeRecord | null>(null)
  
  const [originalFee, setOriginalFee] = useState(0)
  const [scholarship, setScholarship] = useState(0)
  const [isSkipped, setIsSkipped] = useState(false)
  
  const [submitting, setSubmitting] = useState(false)
  const [generating, setGenerating] = useState(false)

  const loadData = async (month: number, year: number) => {
    setLoading(true)
    try {
      const data = await db.getAccountsDataByMonth(month, year)
      setRecords(data)
      
      const statsData = await db.getCollectionStats(month, year)
      setCollectionStats(statsData)
    } catch (err) {
      toast.error('Failed to load fee data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData(selectedMonth, selectedYear)
  }, [selectedMonth, selectedYear])

  const counts = useMemo(() => {
    let due = 0
    let paid = 0
    let partial = 0
    let skipped = 0

    for (const r of records) {
      if (r.status === 'Skipped') {
        skipped++
      } else if (r.amount - r.paidAmount > 0) {
        due++
        if (r.paidAmount > 0) {
          partial++
        }
      } else {
        paid++
      }
    }

    return { due, paid, partial, skipped }
  }, [records])

  const filtered = useMemo(() => {
    let result = records.filter(r => r.studentStatus !== 'inactive')

    if (statusFilter === 'due') {
      result = result.filter(r => r.status !== 'Skipped' && r.amount - r.paidAmount > 0)
    } else if (statusFilter === 'paid') {
      result = result.filter(r => r.status === 'Paid' || (r.status !== 'Skipped' && r.amount > 0 && r.amount === r.paidAmount) || (r.status !== 'Skipped' && r.amount === 0 && r.paidAmount === 0))
    } else if (statusFilter === 'partial') {
      result = result.filter(r => r.status === 'Partially Paid' || (r.paidAmount > 0 && r.amount > r.paidAmount))
    } else if (statusFilter === 'skipped') {
      result = result.filter(r => r.status === 'Skipped')
    }
    
    if (filterDate) {
      result = result.filter(r => r.paymentDate && r.paymentDate.startsWith(filterDate))
    }

    const q = query.trim().toLowerCase()
    if (!q) return result
    return result.filter(
      (r) => r.studentName.toLowerCase().includes(q) || 
             r.studentId.toLowerCase().includes(q) || 
             r.studentIts.includes(q) ||
             r.originalFee.toString().includes(q) ||
             r.amount.toString().includes(q) ||
             r.paidAmount.toString().includes(q) ||
             Math.max(0, r.amount - r.paidAmount).toString().includes(q)
    )
  }, [records, statusFilter, query, filterDate])

  const stats = useMemo(() => {
    const totalStudents = students.filter(s => s.status === 'active').length

    let monthlyCollection = 0
    for (const r of records) {
      monthlyCollection += r.paidAmount
    }

    return { 
      totalStudents, 
      todayCollection: collectionStats.today, 
      monthlyCollection,
      totalCollection: collectionStats.total || monthlyCollection // fallback if total is 0
    }
  }, [students, collectionStats, records])

  const openEditDialog = (record: FeeRecord) => {
    setActive(record)
    setOriginalFee(record.originalFee)
    setScholarship(record.scholarshipAmount)
    setIsSkipped(record.status === 'Skipped')
  }

  const calculatedPayable = isSkipped ? 0 : Math.max(0, originalFee - scholarship)

  async function handleSave() {
    if (!active) return

    if (scholarship < 0 || scholarship > originalFee) {
      toast.error('Scholarship cannot be less than 0 or greater than original fee.')
      return
    }

    if (!isSkipped && calculatedPayable < active.paidAmount) {
      toast.error(`Payable amount (${formatCurrency(calculatedPayable)}) cannot be less than the amount already paid (${formatCurrency(active.paidAmount)}).`)
      return
    }

    setSubmitting(true)
    try {
      await db.updateMonthlyFeeDetails(active.id, originalFee, scholarship, isSkipped)
      toast.success('Fee record updated successfully')
      setActive(null)
      await loadData(selectedMonth, selectedYear)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update fee record')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGenerateFees() {
    setGenerating(true)
    try {
      const count = await db.generateMonthlyFees(selectedMonth, selectedYear)
      if (count > 0) {
        toast.success(`${count} fee records generated for ${MONTHS[selectedMonth-1]} ${selectedYear}.`)
        await loadData(selectedMonth, selectedYear)
      } else {
        toast.info(`Fees for ${MONTHS[selectedMonth-1]} ${selectedYear} are already generated.`)
      }
    } catch (err) {
      console.error('Error generating fees:', err)
      toast.error(err instanceof Error ? err.message : 'Failed to generate monthly fees')
    } finally {
      setGenerating(false)
    }
  }

  function handleExport() {
    const data = filtered.map(r => ({
      'Student Name': r.studentName,
      'ITS': r.studentIts,
      'Billing Month': `${MONTHS[r.billingMonth - 1]} ${r.billingYear}`,
      'Original Fee': r.originalFee,
      'Scholarship': r.scholarshipAmount,
      'Payable (Amount)': r.amount,
      'Paid': r.paidAmount,
      'Due': Math.max(0, r.amount - r.paidAmount),
      'Status': r.status
    }))
    exportToCsv(`janab_fees_${MONTHS[selectedMonth-1]}_${selectedYear}.csv`, data)
  }

  const studentPhoneMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const s of students) {
      const phone = s.mobile || s.fatherMobile || s.motherMobile || ''
      if (phone) map.set(s.id, phone)
    }
    return map
  }, [students])

  function handleSendWhatsAppReminder(record: FeeRecord, dueAmount: number) {
    const rawPhone = studentPhoneMap.get(record.studentId) || ''
    const digits = rawPhone.replace(/\D/g, '')
    if (!digits) {
      toast.error(`No mobile number found for ${record.studentName}`)
      return
    }
    const waNumber = digits.length === 10 ? `91${digits}` : digits
    const monthName = MONTHS[(record.billingMonth || 1) - 1] || ''
    const periodText = monthName && record.billingYear ? `${monthName} ${record.billingYear}` : 'this month'

    const message =
      `Salam\n\n` +
      `*${record.studentName}*,\n\n` +
      `This is a gentle reminder from the *Tahfeez-ul-Quran* administration regarding your monthly fee for *${periodText}*.\n\n` +
      `*Student ITS:* ${record.studentIts}\n` +
      `*Pending Due Amount:* ${formatCurrency(dueAmount)}\n\n` +
      `Kindly clear the pending fee at your earliest convenience. If you have already made the payment, please ignore this message or share the receipt with the Accounts Office.\n\n` +
      `Shukran,\n\n` +
      `_Automated message by Tahfeez Indore Software_`

    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink dark:text-primary-50">Fee Management</h2>
          <p className="text-sm text-ink/50 dark:text-primary-100/50">Manage scholarships and monthly waivers</p>
        </div>
        <div className="flex gap-3 items-center">
          <select 
            className="h-10 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            value={selectedMonth}
            onChange={e => setSelectedMonth(Number(e.target.value))}
          >
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select 
            className="h-10 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            value={selectedYear}
            onChange={e => setSelectedYear(Number(e.target.value))}
          >
            {[2024, 2025, 2026, 2027, 2028].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Total Student" value={stats.totalStudents} icon={Users} tone="primary" index={0} />
        <StatsCard label="Today Collection" value={stats.todayCollection} prefix="₹" icon={IndianRupee} tone="neutral" index={1} />
        <StatsCard label="Monthly Collection" value={stats.monthlyCollection} prefix="₹" icon={Wallet} tone="brass" index={2} />
        <StatsCard label="Total Collection" value={stats.totalCollection} prefix="₹" icon={Wallet} tone="primary" index={3} />
      </div>

      <div className="card-surface p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink/50 dark:text-primary-100/50 px-1">
              {MONTHS[selectedMonth - 1]} {selectedYear}
            </span>

            {/* Quick Due Only Filter Button */}
            <Button
              variant={statusFilter === 'due' ? 'danger' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(statusFilter === 'due' ? 'all' : 'due')}
              className={`h-9 px-3 font-medium gap-1.5 transition-all ${
                statusFilter === 'due'
                  ? 'bg-red-600 hover:bg-red-700 text-white border-red-600 shadow-sm'
                  : 'text-red-600 dark:text-red-400 border-red-500/30 hover:bg-red-500/10'
              }`}
              title="Filter to show only students who have not paid fees"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Due Only</span>
              <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-mono font-bold ${
                statusFilter === 'due' ? 'bg-white text-red-700' : 'bg-red-500/15 text-red-600 dark:text-red-300'
              }`}>
                {counts.due}
              </span>
            </Button>

            {/* Status Filter Dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="h-9 rounded-xl border border-primary-900/15 bg-white/70 px-3 text-xs font-medium text-ink dark:border-primary-100/15 dark:bg-primary-900/40 dark:text-primary-50"
              title="Filter by fee status"
            >
              <option value="all">All Statuses ({records.length})</option>
              <option value="due">Due / Unpaid ({counts.due})</option>
              <option value="partial">Partial ({counts.partial})</option>
              <option value="paid">Paid ({counts.paid})</option>
              <option value="skipped">Skipped ({counts.skipped})</option>
            </select>

            <Input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-auto h-9 text-xs bg-white/70 dark:bg-primary-900/40"
              title="Filter by payment date"
            />
            {filterDate && (
              <Button variant="ghost" size="sm" onClick={() => setFilterDate('')} className="h-9 px-2 text-xs text-ink/50 hover:text-ink">
                Clear
              </Button>
            )}
            {statusFilter !== 'all' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStatusFilter('all')}
                className="h-9 px-2 text-xs text-ink/50 hover:text-ink"
              >
                Reset
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto xl:justify-end">
            <SearchBar value={query} onChange={setQuery} placeholder="Search name, ID, ITS or Fee..." className="w-full sm:w-64" />
            <Button variant="outline" size="sm" onClick={handleGenerateFees} disabled={generating} className="h-9 text-xs">
              {generating ? (
                <span className="mr-1.5 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : null}
              {generating ? 'Generating...' : 'Generate Monthly Fees'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport} className="h-9 text-xs">
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export Excel
            </Button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-surface flex flex-col items-center justify-center gap-2 p-16 text-center">
          <Users className="h-9 w-9 text-ink/25" />
          <p className="font-medium text-ink/60 dark:text-primary-100/60">
            {statusFilter === 'due'
              ? `No students have due fees for ${MONTHS[selectedMonth-1]} ${selectedYear}. All fees are cleared!`
              : `No matching records for ${MONTHS[selectedMonth-1]} ${selectedYear}`}
          </p>
          {statusFilter !== 'all' && (
            <Button variant="outline" size="sm" onClick={() => setStatusFilter('all')} className="mt-2">
              View All Students ({records.length})
            </Button>
          )}
        </div>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-primary-900/10 bg-primary-900/[0.025] dark:bg-white/[0.03] text-left text-xs uppercase tracking-wide text-ink/50 dark:border-primary-100/10 dark:text-primary-100/50">
              <th className="px-4 py-3.5 font-semibold">Student</th>
              <th className="px-4 py-3.5 font-semibold">Original Fee</th>
              <th className="px-4 py-3.5 font-semibold text-red-500">Scholarship</th>
              <th className="px-4 py-3.5 font-semibold text-primary-600 dark:text-primary-300">Payable</th>
              <th className="px-4 py-3.5 font-semibold">Paid</th>
              <th className="px-4 py-3.5 font-semibold">Due</th>
              <th className="px-4 py-3.5 font-semibold">Status</th>
              <th className="px-4 py-3.5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((record, i) => (
              <motion.tr
                key={record.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className={`border-b border-primary-900/[0.05] last:border-0 hover:bg-primary-900/[0.02] dark:border-primary-100/[0.06] dark:hover:bg-primary-100/[0.03] ${record.status === 'Skipped' ? 'opacity-60' : ''}`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#173832] to-[#0E2420] border border-brass-400/25 text-xs font-bold text-brass-300">
                      {record.studentName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-ink dark:text-primary-50">{record.studentName}</div>
                      <div className="text-xs text-ink/50 dark:text-primary-100/50 font-mono mt-0.5">{record.studentIts}</div>
                    </div>
                  </div>
                </td>
                  <td className="px-4 py-3 font-mono">{formatCurrency(record.originalFee)}</td>
                  <td className="px-4 py-3 font-mono text-red-500">{formatCurrency(record.scholarshipAmount)}</td>
                  <td className="px-4 py-3 font-mono text-primary-600 dark:text-primary-300">{formatCurrency(record.amount)}</td>
                  <td className="px-4 py-3 font-mono">{formatCurrency(record.paidAmount)}</td>
                  <td className="px-4 py-3 font-mono">{formatCurrency(Math.max(0, record.amount - record.paidAmount))}</td>
                  <td className="px-4 py-3">
                    <FeeStatusBadge status={
                      record.status === 'Skipped' ? 'Skipped' :
                      record.amount - record.paidAmount === 0 && record.amount > 0 ? 'Paid' :
                      record.amount === 0 && record.paidAmount === 0 ? 'Paid' :
                      record.status === 'Partially Paid' ? 'Partial' : 
                      record.status === 'Paid' ? 'Paid' : 'Due'
                    } />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {record.status !== 'Skipped' && Math.max(0, record.amount - record.paidAmount) > 0 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSendWhatsAppReminder(record, Math.max(0, record.amount - record.paidAmount))}
                          className="border-emerald-600/30 bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600/20 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25 gap-1.5"
                          title="Send WhatsApp Fee Reminder"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Remind</span>
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => openEditDialog(record)}>
                        Edit Fee
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(open) => {
        if (!submitting && !open) setActive(null)
      }}>
        <DialogContent>
          <DialogTitle>Edit Fee Details</DialogTitle>
          <DialogDescription>
            {active?.studentName} • {MONTHS[selectedMonth-1]} {selectedYear}
          </DialogDescription>

          {active && (
            <div className="mt-5 space-y-5">
              
              {active.paidAmount > 0 && (
                <div className="flex items-start gap-3 rounded-xl bg-red-500/[0.08] p-3 text-red-700 dark:text-red-300/90 text-sm">
                  <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                  <p>
                    <strong>Warning:</strong> Payments (₹{active.paidAmount}) have already been recorded for this month. 
                    You cannot reduce the payable amount below the paid amount. No automatic credits or refunds are generated.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between p-3 rounded-xl border border-primary-900/10 dark:border-primary-100/10 bg-primary-900/[0.02] dark:bg-primary-100/[0.02]">
                <Label htmlFor="skip-fee" className="font-semibold cursor-pointer">Skip Fee For This Month</Label>
                <div className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                  <input
                    id="skip-fee"
                    type="checkbox"
                    checked={isSkipped}
                    onChange={(e) => setIsSkipped(e.target.checked)}
                    className="peer sr-only"
                    disabled={submitting}
                  />
                  <span className="pointer-events-none absolute mx-auto h-4 w-8 rounded-full bg-input transition-colors peer-checked:bg-primary-600"></span>
                  <span className="pointer-events-none absolute left-0 inline-block h-5 w-5 transform rounded-full border border-primary-200 bg-white shadow transition-transform peer-checked:translate-x-4"></span>
                </div>
              </div>

              {!isSkipped && (
                <>
                  <div>
                    <Label>Original Fee (₹)</Label>
                    <Input
                      type="number"
                      value={originalFee}
                      onChange={(e) => setOriginalFee(Number(e.target.value))}
                      min={0}
                      disabled={submitting}
                    />
                  </div>

                  <div>
                    <Label>Scholarship Amount (₹)</Label>
                    <Input
                      type="number"
                      value={scholarship}
                      onChange={(e) => setScholarship(Number(e.target.value))}
                      min={0}
                      max={originalFee}
                      disabled={submitting}
                    />
                  </div>
                </>
              )}

              <div className="rounded-xl bg-primary-500/[0.08] p-4 text-center mt-6">
                <p className="text-[11px] uppercase tracking-wide text-primary-700 dark:text-primary-200/70">Calculated Payable Amount</p>
                <p className="mt-1 font-mono text-2xl font-bold text-primary-700 dark:text-primary-200">
                  {formatCurrency(calculatedPayable)}
                </p>
              </div>

              <Button className="w-full relative" variant="brass" onClick={handleSave} disabled={submitting}>
                {submitting ? (
                  <span className="flex items-center justify-center">
                    <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Saving...
                  </span>
                ) : 'Save Fee Details'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
