import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BookOpenText,
  GraduationCap,
  Headphones,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  FileText,
  Lock,
  CheckCircle2,
  Database,
  UserCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { DarkModeToggle } from '@/components/DarkModeToggle'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

// Floating particles with graceful drifting animation
const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: 3 + (i % 4) * 2,
  duration: 12 + (i % 5) * 3,
  delay: (i % 6) * 1.2,
  opacity: 0.2 + (i % 3) * 0.15,
}))

type MainTab = 'existing-user' | 'registration'

export function Login() {
  const [activeTab, setActiveTab] = useState<MainTab>('existing-user')
  const navigate = useNavigate()
  const { loginStaff, loginStudent, loginMusaeden } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  // Terms and Privacy Policy Consent State
  const [termsAccepted, setTermsAccepted] = useState<boolean>(() => {
    return localStorage.getItem('tms_terms_consented') === 'true'
  })
  const [showPolicyModal, setShowPolicyModal] = useState<boolean>(false)
  const [agreeCheckbox, setAgreeCheckbox] = useState<boolean>(false)

  // Automatically show policy modal if user hasn't accepted yet
  useEffect(() => {
    if (!termsAccepted) {
      setShowPolicyModal(true)
    }
  }, [termsAccepted])

  function handleAcceptPolicy() {
    setTermsAccepted(true)
    localStorage.setItem('tms_terms_consented', 'true')
    setShowPolicyModal(false)
    toast.success('Privacy policy & terms accepted. You can now sign in.')
  }

  // Unified Direct Login State
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Universal Authentication Handler
  async function handleUnifiedLogin(e: React.FormEvent) {
    e.preventDefault()

    // Enforce consent before allowing login submission
    if (!termsAccepted) {
      setShowPolicyModal(true)
      return
    }

    setError('')
    setSubmitting(true)

    const identifier = username.trim()
    const lower = identifier.toLowerCase()

    try {
      // 1. Try Janab Staff Login
      if (lower === 'janab') {
        const ok = await loginStaff('janab', identifier, password)
        if (ok) {
          toast.success('Welcome back, Janab!')
          navigate('/janab')
          return
        }
      }

      // 2. Try Accounts Staff Login
      if (lower === 'accounts') {
        const ok = await loginStaff('accounts', identifier, password)
        if (ok) {
          toast.success('Welcome back, Accounts!')
          navigate('/accounts')
          return
        }
      }

      // 3. Try Student Login (matches STD0001 or ITS number)
      const studentOk = await loginStudent(identifier, password)
      if (studentOk) {
        toast.success('Welcome back!')
        navigate('/student')
        return
      }

      // 4. Try Musaeden Login (matches MSD0001 or ITS number)
      const musaedOk = await loginMusaeden(identifier, password)
      if (musaedOk) {
        toast.success('Welcome back, Musaed!')
        navigate('/musaeden')
        return
      }

      // 5. If username was entered as 'janab' or 'accounts' but didn't pass check
      if (lower === 'janab' || lower === 'accounts') {
        setError('Incorrect password for administrative account.')
      } else {
        setError('Invalid credentials. Please verify your ID / ITS number and password.')
      }
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0C1A17] flex flex-col justify-center">
      {/* Background Images: Smooth Ken Burns drift with crossfade transition between Day (bg4.jpg) and Night (bg4 darkmode.png) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Daytime / Light Mode: bg4.jpg */}
        <motion.div
          animate={{
            opacity: isDark ? 0 : 0.88,
            scale: [1, 1.05, 1],
            x: [0, -10, 0],
            y: [0, -6, 0],
          }}
          transition={{
            opacity: { duration: 1.2, ease: 'easeInOut' },
            scale: { duration: 26, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
            x: { duration: 26, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
            y: { duration: 26, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
          }}
          className="absolute inset-[-2%] bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/bg4.jpg')",
          }}
        />

        {/* Nighttime / Dark Mode: bg4 darkmode.png */}
        <motion.div
          animate={{
            opacity: isDark ? 0.92 : 0,
            scale: [1, 1.06, 1],
            x: [0, 10, 0],
            y: [0, -8, 0],
          }}
          transition={{
            opacity: { duration: 1.2, ease: 'easeInOut' },
            scale: { duration: 28, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
            x: { duration: 28, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
            y: { duration: 28, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
          }}
          className="absolute inset-[-2%] bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/bg4%20darkmode.png')",
          }}
        />

        {/* Seamless Soft Atmospheric Overlays so the image blends completely into the bottom and edges */}
        <motion.div
          animate={{
            backgroundColor: isDark ? 'rgba(8, 18, 16, 0.72)' : 'rgba(12, 26, 23, 0.62)',
          }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0 bg-gradient-to-t from-[#0C1A17] via-transparent to-[#0C1A17]/80 backdrop-blur-[1.2px]"
        />
        <div className="absolute inset-0 bg-radial from-transparent via-[#0C1A17]/25 to-[#0C1A17]/95" />

        {/* Smooth Floating Golden Ambient Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {PARTICLES.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-full bg-gradient-to-tr from-brass-400 to-amber-200"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                opacity: p.opacity,
              }}
              animate={{
                y: [0, -45, 0],
                x: [0, (p.id % 2 === 0 ? 18 : -18), 0],
                opacity: [p.opacity * 0.5, p.opacity * 1.4, p.opacity * 0.5],
                scale: [1, 1.3, 1],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      </div>

      {/* Dark Mode Toggle */}
      <div className="absolute right-6 top-6 z-20">
        <DarkModeToggle />
      </div>

      {/* Main Form Center Box */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center px-4 py-16 sm:px-6">
        {/* Brand Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col items-center text-center"
        >
          <div className="mb-4 flex items-center justify-center">
            <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-[#173832] to-[#0E2420] p-2 shadow-soft border border-brass-400/35">
              <img src="/logo.png" alt="Tahfeez Logo" className="h-full w-full object-contain scale-110" />
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl drop-shadow-md">
            Tahfeez Management System
          </h1>
          <p className="mt-1.5 max-w-md text-xs sm:text-sm text-brass-200/80 font-medium tracking-wide">
            Portal Access & Registration
          </p>
        </motion.div>

        {/* 2 Main Top Tabs: 1) Sign In | 2) Registration */}
        <div className="w-full max-w-md">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-black/40 p-1.5 border border-white/10 shadow-2xl backdrop-blur-xl">
            <button
              onClick={() => setActiveTab('existing-user')}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-bold transition-all',
                activeTab === 'existing-user'
                  ? 'bg-brass-500 text-[#0C1A17] font-extrabold shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              )}
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </button>

            <button
              onClick={() => setActiveTab('registration')}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-bold transition-all',
                activeTab === 'registration'
                  ? 'bg-brass-500 text-[#0C1A17] font-extrabold shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              )}
            >
              <UserPlus className="h-4 w-4" />
              <span>Registration</span>
            </button>
          </div>

          {/* Dynamic Tab Body */}
          <div className="mt-6">
            <AnimatePresence mode="wait">
              {/* TAB 1: EXISTING USER (DIRECT SINGLE LOGIN FORM FOR EVERYONE) */}
              {activeTab === 'existing-user' && (
                <motion.div
                  key="existing-user"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-3xl border border-brass-400/30 bg-[#0F2420]/80 p-6 sm:p-7 shadow-2xl backdrop-blur-xl text-white"
                >
                  <div className="mb-5 text-center">
                    <h3 className="font-display text-lg font-bold text-white">
                      Sign In to Account
                    </h3>
                    <p className="mt-1 text-xs text-brass-200/70">
                      Enter your ID, ITS number, or username to continue
                    </p>
                  </div>

                  <form onSubmit={handleUnifiedLogin} className="space-y-4">
                    <div>
                      <Label className="text-white/80 text-xs">Username / Student ID / ITS</Label>
                      <Input
                        disabled={!termsAccepted}
                        autoFocus={termsAccepted}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. STD0001, MSD0001, or ITS number"
                        className={cn(
                          "h-10 text-xs sm:text-sm bg-black/30 border-white/15 text-white placeholder:text-white/35 focus:border-brass-400",
                          !termsAccepted && "opacity-60 cursor-not-allowed"
                        )}
                        required
                      />
                    </div>

                    <div>
                      <Label className="text-white/80 text-xs">Password</Label>
                      <div className="relative">
                        <Input
                          disabled={!termsAccepted}
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className={cn(
                            "h-10 pr-10 text-xs sm:text-sm bg-black/30 border-white/15 text-white placeholder:text-white/35 focus:border-brass-400",
                            !termsAccepted && "opacity-60 cursor-not-allowed"
                          )}
                          required
                        />
                        <button
                          type="button"
                          disabled={!termsAccepted}
                          onClick={() => setShowPassword((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors disabled:opacity-40"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {!termsAccepted && (
                      <div className="rounded-xl border border-brass-400/40 bg-brass-400/10 p-3 text-xs text-brass-200 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Lock className="h-4 w-4 text-brass-300 shrink-0" />
                          <span>Accept Terms & Privacy Policy to unlock login.</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowPolicyModal(true)}
                          className="text-xs font-bold text-brass-300 underline hover:text-brass-200 shrink-0"
                        >
                          Review & Accept
                        </button>
                      </div>
                    )}

                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-xl border border-red-500/30 bg-red-500/20 p-2.5 text-xs font-semibold text-red-200"
                      >
                        {error}
                      </motion.div>
                    )}

                    <Button
                      type="submit"
                      variant="brass"
                      className="w-full h-11 shadow-sm font-bold gap-2 text-sm mt-3 text-[#0C1A17]"
                      disabled={submitting || !termsAccepted}
                    >
                      {submitting ? 'Authenticating...' : 'Sign In'}
                      <ArrowRight className="h-4 w-4" />
                    </Button>

                    {termsAccepted && (
                      <div className="pt-2 text-center">
                        <button
                          type="button"
                          onClick={() => setShowPolicyModal(true)}
                          className="text-[11px] text-brass-300/80 hover:text-brass-200 underline transition-colors"
                        >
                          View Terms of Use & Privacy Policy
                        </button>
                      </div>
                    )}
                  </form>
                </motion.div>
              )}

              {/* TAB 2: REGISTRATION (STUDENT REGISTRATION & MUSAEDEN REGISTRATION) */}
              {activeTab === 'registration' && (
                <motion.div
                  key="registration"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3.5"
                >
                  {/* Card 1: Student Registration */}
                  <div
                    onClick={() => navigate('/register')}
                    className="rounded-2xl border border-brass-400/30 bg-[#0F2420]/80 p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:border-brass-400 hover:shadow-xl transition-all group backdrop-blur-xl text-white"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-primary-700 text-white shadow-soft group-hover:scale-105 transition-transform">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <h4 className="font-display text-base font-bold text-white">
                        Student Registration
                      </h4>
                    </div>
                    <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-brass-300 group-hover:translate-x-1 transition-all shrink-0" />
                  </div>

                  {/* Card 2: Musaeden Registration */}
                  <div
                    onClick={() => navigate('/musaeden/register')}
                    className="rounded-2xl border border-brass-400/30 bg-[#0F2420]/80 p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:border-brass-400 hover:shadow-xl transition-all group backdrop-blur-xl text-white"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brass-500 to-primary-700 text-white shadow-soft group-hover:scale-105 transition-transform">
                        <Headphones className="h-5 w-5" />
                      </div>
                      <h4 className="font-display text-base font-bold text-white">
                        Musaeden Registration
                      </h4>
                    </div>
                    <ArrowRight className="h-5 w-5 text-white/40 group-hover:text-brass-300 group-hover:translate-x-1 transition-all shrink-0" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Small Discreet Branding Link */}
        <div className="mt-8 flex justify-center">
          <a
            href="https://wa.me/917223861653"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] text-white/50 hover:text-brass-300 transition-colors"
          >
            <span>Built by <strong className="font-semibold text-white/70">Ameroids Tech Studio</strong></span>
            <span className="text-white/30">•</span>
            <span>+91 72238 61653</span>
          </a>
        </div>
      </div>

      {/* ── Privacy Policy & Terms and Conditions Modal ── */}
      <AnimatePresence>
        {showPolicyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => {
                if (termsAccepted) setShowPolicyModal(false)
              }}
            />

            {/* Modal Dialog Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative z-10 w-full max-w-xl max-h-[88vh] flex flex-col rounded-3xl border border-brass-400/40 bg-[#0A1A17] p-6 sm:p-7 shadow-2xl text-white overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-start gap-4 pb-4 border-b border-white/10 shrink-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brass-400/15 border border-brass-400/30 text-brass-300">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                    Privacy Policy & Terms of Service
                  </h3>
                  <p className="text-xs text-brass-200/80 mt-0.5">
                    Tahfeez Management System (TMS) Data Disclosure & Agreement
                  </p>
                </div>
              </div>

              {/* Scrollable Content Body with Information on Collected Details */}
              <div className="flex-1 overflow-y-auto pr-1 py-4 space-y-4 text-xs sm:text-[13px] leading-relaxed text-white/80">
                <div className="rounded-xl bg-white/5 p-3.5 border border-white/10">
                  <p className="font-medium text-brass-200">
                    Before accessing the Tahfeez Management System, please review the institutional data collection policy below. All users (Janab administration, Musaeden, Students, and Accounts) must acknowledge and agree to these terms.
                  </p>
                </div>

                {/* Section 1: Data We Collect */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-brass-300 text-sm">
                    <Database className="h-4 w-4" />
                    <h4>1. What Details We Collect</h4>
                  </div>
                  <ul className="list-disc pl-5 space-y-1.5 text-white/75">
                    <li>
                      <strong className="text-white">Identity & ITS Details:</strong> Official full name, 8-digit ITS number, unique institutional Student ID or Musaed ID, and assigned photograph.
                    </li>
                    <li>
                      <strong className="text-white">Contact & Family Information:</strong> Primary contact numbers, parent/guardian mobile numbers, email addresses, and residential city/address.
                    </li>
                    <li>
                      <strong className="text-white">Quran Memorization (Hifz) Records:</strong> Surah and Juz completion milestones, recitation revision progress, and instructor evaluations.
                    </li>
                    <li>
                      <strong className="text-white">Attendance Logs:</strong> Daily session timestamps, QR-code scans, presence records, and leave requests.
                    </li>
                    <li>
                      <strong className="text-white">Fee & Financial Records:</strong> Tuition payment schedules, transaction receipts, payment statuses, and fee concession logs handled by Accounts.
                    </li>
                  </ul>
                </div>

                {/* Section 2: How Data is Used */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-brass-300 text-sm">
                    <UserCheck className="h-4 w-4" />
                    <h4>2. How We Use Your Information</h4>
                  </div>
                  <p className="text-white/75">
                    All gathered information is used strictly for internal Tahfeez institutional administration, monitoring Quranic memorization milestones, generating verified digital ID cards, tracking attendance, and processing official receipts.
                  </p>
                </div>

                {/* Section 3: Data Security & Strict Privacy */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-brass-300 text-sm">
                    <Lock className="h-4 w-4" />
                    <h4>3. Confidentiality & Third-Party Protection</h4>
                  </div>
                  <p className="text-white/75">
                    Your personal information and Hifz records are strictly confidential. We never sell, rent, or distribute any user information to third-party advertisers or external organizations. Access is restricted to authorized faculty and administrative staff.
                  </p>
                </div>

                {/* Section 4: User Agreement */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-brass-300 text-sm">
                    <FileText className="h-4 w-4" />
                    <h4>4. Terms of Access & Integrity</h4>
                  </div>
                  <p className="text-white/75">
                    Users agree to provide accurate information and safeguard their login credentials. Misuse of the portal, unauthorized access attempts, or falsification of attendance records is strictly prohibited.
                  </p>
                </div>
              </div>

              {/* Acceptance Footer */}
              <div className="pt-4 border-t border-white/10 shrink-0 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreeCheckbox || termsAccepted}
                    onChange={(e) => setAgreeCheckbox(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-white/30 text-brass-500 focus:ring-brass-400 focus:ring-offset-0 bg-black/40 accent-amber-500 cursor-pointer"
                  />
                  <span className="text-xs text-white/90">
                    I have read, understood, and accept the <strong className="text-brass-300">Privacy Policy & Terms and Conditions</strong> and consent to institutional data processing.
                  </span>
                </label>

                <div className="flex items-center justify-end gap-3 pt-1">
                  {termsAccepted && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setShowPolicyModal(false)}
                      className="text-white/70 hover:text-white text-xs h-10 px-4"
                    >
                      Close
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="brass"
                    disabled={!agreeCheckbox && !termsAccepted}
                    onClick={handleAcceptPolicy}
                    className="font-bold text-xs h-10 px-6 gap-2 text-[#0C1A17] shadow-sm disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{termsAccepted ? 'Confirmed & Continue' : 'Accept & Unlock Login'}</span>
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
