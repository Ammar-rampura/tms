import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarCheck,
  Camera,
  CameraOff,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Trash2,
  UserCheck,
  Users,
  Headphones,
  GraduationCap,
  Sparkles,
  Calendar,
  Volume2,
} from 'lucide-react'
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode'
import { db } from '@/lib/db'
import type { AttendanceRecord } from '@/types'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { Skeleton } from '@/components/Skeleton'
import { toast } from 'sonner'

export function JanabAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<string>(
    () => new Date().toISOString().split('T')[0]
  )
  const [filterType, setFilterType] = useState<'All' | 'student' | 'musaeden'>('All')
  const [searchQuery, setSearchQuery] = useState('')

  // Scanner state
  const [cameraActive, setCameraActive] = useState(false)
  const [lastScannedResult, setLastScannedResult] = useState<{
    name: string
    userType: string
    time: string
    isDuplicate: boolean
  } | null>(null)
  const scannerInstanceRef = useRef<Html5Qrcode | null>(null)
  const isScanningRef = useRef(false)

  // Manual Entry Form
  const [manualInput, setManualInput] = useState('')
  const [manualSubmitting, setManualSubmitting] = useState(false)

  useEffect(() => {
    loadAttendance(selectedDate)
  }, [selectedDate])

  async function loadAttendance(dateStr: string) {
    setLoading(true)
    try {
      const data = await db.getAttendanceByDate(dateStr)
      setRecords(data)
    } catch (err) {
      console.error(err)
      toast.error('Failed to load attendance records')
    } finally {
      setLoading(false)
    }
  }

  // Audio beep playback on scan
  function playSuccessBeep() {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, ctx.currentTime) // A5 note
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.25)
    } catch {
      // AudioContext not allowed or not supported; ignore gracefully
    }
  }

  // Process decoded QR text or manual entry
  async function processScanData(qrText: string) {
    let payload: {
      userType?: 'student' | 'musaeden'
      userId?: string
      its?: string
      name?: string
    } | null = null

    // Try parsing JSON payload from our generated ID cards
    try {
      const parsed = JSON.parse(qrText)
      if (parsed.prefix === 'TMS_ATTENDANCE' || parsed.userId) {
        payload = {
          userType: parsed.userType || 'student',
          userId: parsed.userId,
          its: parsed.its,
          name: parsed.name,
        }
      }
    } catch {
      // Plain text (e.g. barcode scanner typed ITS or Student ID)
    }

    // Fallback: If not JSON, search by ID or ITS in DB
    if (!payload) {
      const term = qrText.trim().toUpperCase()
      if (!term) return

      // Look up student
      const studentMatch = await db.getById(term) || (await db.getAll()).find((s) => s.its === term || s.id.toUpperCase() === term)
      if (studentMatch) {
        payload = {
          userType: 'student',
          userId: studentMatch.id,
          its: studentMatch.its,
          name: studentMatch.name,
        }
      } else {
        // Look up musaed
        const musaedList = await db.getAllMusaedeen()
        const musaedMatch = musaedList.find((m: { its: string; id: string; name: string }) => m.its === term || m.id.toUpperCase() === term)
        if (musaedMatch) {
          payload = {
            userType: 'musaeden',
            userId: musaedMatch.id,
            its: musaedMatch.its,
            name: musaedMatch.name,
          }
        }
      }
    }

    if (!payload || !payload.userId) {
      toast.error(`Unrecognized QR or ID: "${qrText}"`)
      return
    }

    try {
      const res = await db.markAttendance({
        userType: payload.userType || 'student',
        userId: payload.userId,
        name: payload.name || payload.userId,
        its: payload.its || '',
      })

      playSuccessBeep()

      if (res.isDuplicate) {
        toast.info(`${payload.name} has already marked attendance for today at ${res.record.time}`)
        setLastScannedResult({
          name: payload.name || payload.userId,
          userType: payload.userType || 'student',
          time: res.record.time,
          isDuplicate: true,
        })
      } else {
        toast.success(`Marked Present: ${payload.name} (${payload.userType})`)
        setLastScannedResult({
          name: payload.name || payload.userId,
          userType: payload.userType || 'student',
          time: res.record.time,
          isDuplicate: false,
        })
        loadAttendance(selectedDate)
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to record attendance')
    }
  }

  // Camera Scanner Lifecycle
  async function startCameraScanner() {
    try {
      setCameraActive(true)
      // Small timeout to let DOM render #reader element
      setTimeout(async () => {
        try {
          const html5QrCode = new Html5Qrcode('qr-camera-reader')
          scannerInstanceRef.current = html5QrCode

          const config = {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          }

          await html5QrCode.start(
            { facingMode: 'environment' },
            config,
            async (decodedText) => {
              if (isScanningRef.current) return
              isScanningRef.current = true
              await processScanData(decodedText)
              setTimeout(() => {
                isScanningRef.current = false
              }, 2000) // 2 second throttle between scans
            },
            () => {
              // Frame scan error; ignore normal frame misses
            }
          )
        } catch (err) {
          console.error('Camera init error:', err)
          toast.error('Camera permission denied or camera not available')
          setCameraActive(false)
        }
      }, 100)
    } catch (err) {
      console.error(err)
      setCameraActive(false)
    }
  }

  async function stopCameraScanner() {
    if (scannerInstanceRef.current) {
      try {
        await scannerInstanceRef.current.stop()
        scannerInstanceRef.current.clear()
      } catch (err) {
        console.error('Error stopping camera:', err)
      }
      scannerInstanceRef.current = null
    }
    setCameraActive(false)
  }

  // Handle manual submit
  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!manualInput.trim()) return
    setManualSubmitting(true)
    try {
      await processScanData(manualInput.trim())
      setManualInput('')
    } finally {
      setManualSubmitting(false)
    }
  }

  // Handle record delete
  async function handleDelete(id: string, name: string) {
    if (!confirm(`Remove attendance log for ${name}?`)) return
    try {
      await db.deleteAttendanceRecord(id)
      toast.success(`Removed attendance log for ${name}`)
      loadAttendance(selectedDate)
    } catch (err) {
      console.error(err)
      toast.error('Failed to remove attendance record')
    }
  }

  // Filter records
  const filtered = records.filter((r) => {
    const matchesType = filterType === 'All' || r.userType === filterType
    const q = searchQuery.trim().toLowerCase()
    if (!q) return matchesType
    const matchesQuery =
      r.name.toLowerCase().includes(q) ||
      r.its.toLowerCase().includes(q) ||
      r.userId.toLowerCase().includes(q)
    return matchesType && matchesQuery
  })

  const stats = {
    total: records.length,
    students: records.filter((r) => r.userType === 'student').length,
    musaeden: records.filter((r) => r.userType === 'musaeden').length,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink dark:text-primary-50">
              Attendance & QR Scanner
            </h1>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-400/20">
              Live Attendance
            </span>
          </div>
          <p className="text-xs text-ink/60 dark:text-primary-100/60 mt-1">
            Real-time barcode/QR scanner and daily attendance log for Students and Musaedeen
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-ink/40 dark:text-primary-100/40" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="h-9 rounded-xl border border-primary-900/12 bg-white px-3 text-xs font-medium text-ink shadow-sm dark:border-primary-100/12 dark:bg-primary-900/40 dark:text-primary-50 focus:border-brass-400 focus:outline-none"
          />
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card-surface relative overflow-hidden p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-primary-600" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-ink/45 dark:text-primary-100/45">
            Total Present
          </p>
          <p className="font-display text-2xl font-bold text-ink dark:text-primary-50 mt-1.5">
            {stats.total}
          </p>
        </div>

        <div className="card-surface relative overflow-hidden p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-primary-700 dark:text-brass-300">
            Students Present
          </p>
          <p className="font-display text-2xl font-bold text-primary-800 dark:text-primary-100 mt-1.5">
            {stats.students}
          </p>
        </div>

        <div className="card-surface relative overflow-hidden p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-brass-500" />
          <p className="text-[10px] font-bold uppercase tracking-wider text-brass-700 dark:text-brass-300">
            Musaedeen Present
          </p>
          <p className="font-display text-2xl font-bold text-brass-800 dark:text-brass-300 mt-1.5">
            {stats.musaeden}
          </p>
        </div>
      </div>

      {/* Scanner & Manual Entry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: QR Scanner & Manual Input */}
        <div className="lg:col-span-5 space-y-4">
          {/* Live Camera Scanner Card */}
          <div className="card-surface p-5 space-y-4 overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brass-400/20 text-brass-700 dark:text-brass-300">
                  <Camera className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-ink dark:text-primary-50">
                    Live QR Camera Scanner
                  </h3>
                  <p className="text-[11px] text-ink/50 dark:text-primary-100/50">
                    Point camera at Student or Musaed ID badge
                  </p>
                </div>
              </div>

              {cameraActive ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={stopCameraScanner}
                  className="h-8 gap-1.5 text-xs border-red-400/40 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  <CameraOff className="h-3.5 w-3.5" /> Stop Camera
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="brass"
                  onClick={startCameraScanner}
                  className="h-8 gap-1.5 text-xs shadow-glow"
                >
                  <Camera className="h-3.5 w-3.5" /> Start Camera
                </Button>
              )}
            </div>

            {/* Video Preview Box */}
            {cameraActive ? (
              <div className="relative overflow-hidden rounded-xl border-2 border-brass-400/40 bg-black aspect-square max-w-[320px] mx-auto shadow-inner">
                <div id="qr-camera-reader" className="w-full h-full" />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="h-48 w-48 rounded-2xl border-2 border-brass-400 border-dashed animate-pulse" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-primary-900/15 bg-primary-900/[0.02] p-8 text-center dark:border-primary-100/15 dark:bg-primary-100/[0.02]">
                <Camera className="h-10 w-10 text-ink/20 dark:text-primary-100/20 mb-2" />
                <p className="text-xs font-semibold text-ink/70 dark:text-primary-100/70">
                  Camera is turned off
                </p>
                <p className="text-[11px] text-ink/45 dark:text-primary-100/45 max-w-xs mt-0.5">
                  Click &apos;Start Camera&apos; to scan ID cards, or use manual entry below.
                </p>
              </div>
            )}

            {/* Last Scanned Feedback Toast */}
            {lastScannedResult && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-3 rounded-xl border text-xs flex items-center justify-between ${lastScannedResult.isDuplicate
                    ? 'border-amber-400/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  }`}
              >
                <div className="flex items-center gap-2">
                  {lastScannedResult.isDuplicate ? (
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  )}
                  <div>
                    <span className="font-bold">{lastScannedResult.name}</span>
                    <span className="opacity-75"> ({lastScannedResult.userType})</span>
                    <p className="text-[10px] opacity-75">
                      {lastScannedResult.isDuplicate ? 'Already marked today at' : 'Marked at'}{' '}
                      {lastScannedResult.time}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Manual / Barcode Scanner Input */}
          <div className="card-surface p-5 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink/50 dark:text-primary-100/50">
              Manual Entry / USB Barcode Reader
            </h4>
            <p className="text-xs text-ink/60 dark:text-primary-100/60">
              Type or scan Student ID, Musaed ID, or ITS number and press Enter:
            </p>

            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <Input
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="e.g. STD0001, MSD0001, or 40701458"
                className="h-9 text-xs"
                autoFocus
              />
              <Button
                type="submit"
                variant="brass"
                size="sm"
                className="h-9 shrink-0 gap-1.5"
                disabled={manualSubmitting || !manualInput.trim()}
              >
                <UserCheck className="h-3.5 w-3.5" /> Mark
              </Button>
            </form>
          </div>
        </div>

        {/* Right Column: Attendance Records Table */}
        <div className="lg:col-span-7 card-surface p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-ink dark:text-primary-50 flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary-600 dark:text-brass-400" />
                Attendance Log ({selectedDate})
              </h3>
              <p className="text-xs text-ink/50 dark:text-primary-100/50">
                {records.length} attendees logged for this date
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5">
              {(['All', 'student', 'musaeden'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`rounded-xl px-3 py-1 text-xs font-semibold transition-all ${filterType === t
                      ? 'bg-brass-500 text-[#0C1A17] font-bold shadow-sm'
                      : 'text-ink/60 hover:text-ink hover:bg-primary-900/5 dark:text-primary-100/60'
                    }`}
                >
                  {t === 'All' ? 'All' : t === 'student' ? 'Students' : 'Musaedeen'}
                </button>
              ))}
            </div>
          </div>

          {/* Search inside log */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink/40 dark:text-primary-100/40" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter today's attendees by name, ITS, ID..."
              className="pl-9 h-8 text-xs"
            />
          </div>

          {/* Records Table */}
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center text-ink/40 dark:text-primary-100/40">
              <CalendarCheck className="h-10 w-10 mb-2 opacity-30 text-primary-600" />
              <p className="font-semibold text-sm">No Attendance Records</p>
              <p className="text-xs max-w-xs mt-1">
                {records.length === 0
                  ? `No attendance has been recorded yet for ${selectedDate}. Scan QR code or enter ID to mark.`
                  : 'No records match your filter criteria.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-primary-900/[0.06] text-[10px] font-semibold uppercase tracking-wider text-ink/45 dark:border-primary-100/[0.08] dark:text-primary-100/45">
                    <th className="pb-2.5 pl-2">Attendee</th>
                    <th className="pb-2.5">Role</th>
                    <th className="pb-2.5">ITS Number</th>
                    <th className="pb-2.5">Time In</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 pr-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-900/[0.04] dark:divide-primary-100/[0.04]">
                  {filtered.map((r) => (
                    <tr
                      key={r.id}
                      className="group hover:bg-primary-900/[0.02] dark:hover:bg-primary-100/[0.02] transition-colors"
                    >
                      <td className="py-2.5 pl-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-900/[0.06] font-display font-bold text-xs text-primary-800 dark:bg-primary-100/[0.08] dark:text-primary-100">
                            {r.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-ink dark:text-primary-50 line-clamp-1">
                              {r.name}
                            </p>
                            <p className="font-mono text-[10px] text-ink/50 dark:text-primary-100/50">
                              {r.userId}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase ${r.userType === 'student'
                              ? 'bg-primary-600/10 text-primary-700 dark:text-primary-300'
                              : 'bg-brass-500/15 text-brass-700 dark:text-brass-300'
                            }`}
                        >
                          {r.userType === 'student' ? (
                            <>
                              <GraduationCap className="h-2.5 w-2.5" /> Student
                            </>
                          ) : (
                            <>
                              <Headphones className="h-2.5 w-2.5" /> Musaed
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-2.5 font-mono text-ink/75 dark:text-primary-100/75">
                        {r.its}
                      </td>
                      <td className="py-2.5 font-mono font-medium text-ink dark:text-primary-50">
                        {r.time}
                      </td>
                      <td className="py-2.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {r.status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-2 text-right">
                        <button
                          onClick={() => handleDelete(r.id, r.name)}
                          className="text-ink/30 hover:text-red-600 dark:text-primary-100/30 dark:hover:text-red-400 transition-colors p-1"
                          title="Delete record"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
