import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  MapPin,
  User,
  Hash,
  KeyRound,
  Phone,
  Mail,
  Users,
  Check,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Label, FieldError } from '@/components/ui/input'
import { CredentialCard } from '@/components/CredentialCard'
import { useData } from '@/context/DataContext'
import { MARAHIL } from '@/lib/quran'
import type { Student } from '@/types'
import { toast } from 'sonner'

const schema = z.object({
  name: z.string().min(2, 'Full name is required'),
  age: z.coerce.number().min(3, 'Enter a valid age').max(99, 'Enter a valid age'),
  its: z.string().regex(/^\d{8}$/, 'ITS number must be exactly 8 digits'),
  itsPassword: z.string().optional(),
  mobile: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  fatherName: z.string().min(2, "Father's name is required"),
  fatherIts: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{8}$/.test(val), {
      message: "Father's ITS must be exactly 8 digits if provided",
    }),
  motherName: z.string().min(2, "Mother's name is required"),
  motherIts: z
    .string()
    .optional()
    .refine((val) => !val || /^\d{8}$/.test(val), {
      message: "Mother's ITS must be exactly 8 digits if provided",
    }),
  fatherMobile: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  motherMobile: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email address'),
  address: z.string().min(5, 'Address is required'),
  program: z.enum(['Tahfeez', 'Taiseer', 'Atfaal']),
  completedJuz: z.array(z.number()),
  remarks: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const WIZARD_STEPS = [
  { title: "Let's start with the student", subtitle: 'Tell us their full name, program, and age' },
  { title: 'ITS & Contact Details', subtitle: 'Enter their 8-digit ITS number and mobile' },
  { title: "Father's Information", subtitle: "Provide father's name, mobile, and optional ITS" },
  { title: "Mother's Information", subtitle: "Provide mother's name, mobile, and optional ITS" },
  { title: 'Email & Home Address', subtitle: 'Where should we send updates and receipts?' },
  { title: 'Quran Memorization Progress', subtitle: 'Select any Juz already completed (if applicable)' },
]

const stepFields: (keyof FormValues)[][] = [
  ['name', 'program', 'age'],
  ['its', 'itsPassword', 'mobile'],
  ['fatherName', 'fatherMobile', 'fatherIts'],
  ['motherName', 'motherMobile', 'motherIts'],
  ['email', 'address'],
  ['completedJuz', 'remarks'],
]

const PROGRAMS = [
  { id: 'Tahfeez', label: 'Tahfeez', desc: 'Full Hifz-ul-Quran track' },
  { id: 'Taiseer', label: 'Taiseer', desc: 'Guided memorization & nazera' },
  { id: 'Atfaal', label: 'Atfaal', desc: 'Foundation & young learners' },
] as const

export function StudentRegister() {
  const [step, setStep] = useState(0)
  const [createdStudent, setCreatedStudent] = useState<Student | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [canSubmitForm, setCanSubmitForm] = useState(false)
  const { register: registerStudent } = useData()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { program: 'Tahfeez', completedJuz: [] },
    mode: 'onBlur',
  })

  useEffect(() => {
    if (step === WIZARD_STEPS.length - 1) {
      const timer = setTimeout(() => setCanSubmitForm(true), 400)
      return () => clearTimeout(timer)
    } else {
      setCanSubmitForm(false)
    }
  }, [step])

  const program = watch('program')
  const completedJuz = watch('completedJuz')

  const toggleJuz = (juz: number) => {
    if (completedJuz.includes(juz)) {
      setValue('completedJuz', completedJuz.filter((j) => j !== juz))
    } else {
      setValue('completedJuz', [...completedJuz, juz])
    }
  }

  async function goNext() {
    const valid = await trigger(stepFields[step])
    if (valid) setStep((s) => Math.min(s + 1, WIZARD_STEPS.length - 1))
  }

  function handleBackAction() {
    if (step > 0) {
      setStep((s) => s - 1)
    } else {
      navigate('/login')
    }
  }

  async function onSubmit(values: FormValues) {
    if (step !== WIZARD_STEPS.length - 1) {
      await goNext()
      return
    }
    setSubmitting(true)
    try {
      const student = await registerStudent(values)
      setCreatedStudent(student)
      toast.success('Student registered successfully')
    } catch (err) {
      console.error('Registration error:', err)
      toast.error(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (createdStudent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-16 dark:bg-primary-900">
        <CredentialCard student={createdStudent} onDone={() => navigate('/login')} />
      </div>
    )
  }

  const progressPct = Math.round(((step + 1) / WIZARD_STEPS.length) * 100)

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0C1A17] px-4 py-10 sm:px-6 flex flex-col justify-center">
      {/* Atmospheric Background Image */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-45 dark:opacity-55 scale-105"
          style={{ backgroundImage: "url('/bg4.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C1A17] via-[#0C1A17]/70 to-[#0C1A17]/80 backdrop-blur-[1.5px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-2xl">
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-brass-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to login
        </button>

        {/* Header */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#173832] to-[#0E2420] border border-brass-400/30 p-1 shadow-soft">
              <img src="/logo.png" alt="Tahfeez Logo" className="h-full w-full object-contain scale-110" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">
                Student Registration
              </h1>
              <p className="text-xs sm:text-sm text-brass-200/80">
                Step {step + 1} of {WIZARD_STEPS.length} • {progressPct}% Complete
              </p>
            </div>
          </div>
        </div>

        {/* Sleek Progress Bar */}
        <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-white/15">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#173832] via-primary-500 to-brass-500"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </div>

        {/* Interactive Wizard Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="dark rounded-3xl border border-brass-400/30 bg-[#0F2420]/85 p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-white overflow-hidden"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                {/* Step Question Title */}
                <div className="border-b border-primary-900/[0.06] dark:border-primary-100/[0.08] pb-4">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-ink dark:text-primary-50">
                    {WIZARD_STEPS[step].title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-ink/55 dark:text-primary-100/55">
                    {WIZARD_STEPS[step].subtitle}
                  </p>
                </div>

                {/* STEP 0: Name, Program, Age */}
                {step === 0 && (
                  <div className="space-y-4">
                    <div>
                      <Label>Full Name</Label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" autoFocus placeholder="e.g. Ammar Rampurawala" {...register('name')} error={!!errors.name} />
                      </div>
                      <FieldError>{errors.name?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Select Program</Label>
                      <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {PROGRAMS.map((p) => {
                          const active = program === p.id
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setValue('program', p.id, { shouldValidate: true })}
                              className={`rounded-xl border p-3 text-left transition-all ${active
                                ? 'border-brass-500 bg-brass-500/15 dark:bg-brass-500/20 shadow-sm'
                                : 'border-primary-900/15 dark:border-primary-100/15 hover:bg-primary-900/[0.03] dark:hover:bg-white/[0.04]'
                                }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-display text-sm font-bold text-ink dark:text-primary-50">{p.label}</span>
                                {active && <Check className="h-4 w-4 text-brass-600 dark:text-brass-300" />}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <Label>Age</Label>
                      <Input type="number" min={3} max={99} placeholder="e.g. 12" {...register('age')} error={!!errors.age} />
                      <FieldError>{errors.age?.message}</FieldError>
                    </div>
                  </div>
                )}

                {/* STEP 1: ITS, ITS Password, Mobile */}
                {step === 1 && (
                  <div className="space-y-4">
                    <div>
                      <Label>ITS Number</Label>
                      <div className="relative">
                        <Hash className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" autoFocus placeholder="8-digit ITS number" {...register('its')} error={!!errors.its} />
                      </div>
                      <FieldError>{errors.its?.message}</FieldError>
                    </div>

                    <div>
                      <Label>ITS Password <span className="text-xs font-normal text-ink/45 dark:text-primary-100/45">(Optional)</span></Label>
                      <div className="relative">
                        <KeyRound className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" type="text" placeholder="Enter ITS Password" {...register('itsPassword')} error={!!errors.itsPassword} />
                      </div>
                      <FieldError>{errors.itsPassword?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Student Mobile Number</Label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="10-digit mobile" {...register('mobile')} error={!!errors.mobile} />
                      </div>
                      <FieldError>{errors.mobile?.message}</FieldError>
                    </div>
                  </div>
                )}

                {/* STEP 2: Father's Details */}
                {step === 2 && (
                  <div className="space-y-4">
                    <div>
                      <Label>Father's Name</Label>
                      <div className="relative">
                        <Users className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" autoFocus placeholder="e.g. Taher Bhai" {...register('fatherName')} error={!!errors.fatherName} />
                      </div>
                      <FieldError>{errors.fatherName?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Father's Mobile Number</Label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="10-digit mobile" {...register('fatherMobile')} error={!!errors.fatherMobile} />
                      </div>
                      <FieldError>{errors.fatherMobile?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Father's ITS <span className="text-xs font-normal text-ink/45 dark:text-primary-100/45">(Optional)</span></Label>
                      <div className="relative">
                        <Hash className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="8-digit ITS number" {...register('fatherIts')} error={!!errors.fatherIts} />
                      </div>
                      <FieldError>{errors.fatherIts?.message}</FieldError>
                    </div>
                  </div>
                )}

                {/* STEP 3: Mother's Details */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div>
                      <Label>Mother's Name</Label>
                      <div className="relative">
                        <Users className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" autoFocus placeholder="e.g. Fatema Ben" {...register('motherName')} error={!!errors.motherName} />
                      </div>
                      <FieldError>{errors.motherName?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Mother's Mobile Number</Label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="10-digit mobile" {...register('motherMobile')} error={!!errors.motherMobile} />
                      </div>
                      <FieldError>{errors.motherMobile?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Mother's ITS <span className="text-xs font-normal text-ink/45 dark:text-primary-100/45">(Optional)</span></Label>
                      <div className="relative">
                        <Hash className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="8-digit ITS number" {...register('motherIts')} error={!!errors.motherIts} />
                      </div>
                      <FieldError>{errors.motherIts?.message}</FieldError>
                    </div>
                  </div>
                )}

                {/* STEP 4: Email & Address */}
                {step === 4 && (
                  <div className="space-y-4">
                    <div>
                      <Label>Email Address</Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" autoFocus type="email" placeholder="e.g. name@example.com" {...register('email')} error={!!errors.email} />
                      </div>
                      <FieldError>{errors.email?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Residential Address</Label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="House No, Mohalla, City, State" {...register('address')} error={!!errors.address} />
                      </div>
                      <FieldError>{errors.address?.message}</FieldError>
                    </div>
                  </div>
                )}

                {/* STEP 5: Quran Memorization */}
                {step === 5 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Completed Juz</Label>
                      <span className="rounded-full bg-brass-500/15 px-2.5 py-0.5 text-xs font-bold text-brass-700 dark:text-brass-300">
                        {completedJuz.length} / 30 Selected
                      </span>
                    </div>

                    <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                      {MARAHIL.map((m) => (
                        <div key={m.id} className="rounded-xl border border-primary-900/10 p-3 dark:border-primary-100/10">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-ink/70 dark:text-primary-100/70">{m.name}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const allSelected = m.juz.every((j) => completedJuz.includes(j))
                                if (allSelected) {
                                  setValue('completedJuz', completedJuz.filter((j) => !m.juz.includes(j)))
                                } else {
                                  setValue('completedJuz', Array.from(new Set([...completedJuz, ...m.juz])))
                                }
                              }}
                              className="text-[11px] font-semibold text-primary-600 hover:underline dark:text-brass-300"
                            >
                              {m.juz.every((j) => completedJuz.includes(j)) ? 'Unselect All' : 'Select All'}
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {m.juz.map((juz) => {
                              const active = completedJuz.includes(juz)
                              return (
                                <button
                                  key={juz}
                                  type="button"
                                  onClick={() => toggleJuz(juz)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${active
                                    ? 'bg-brass-500 text-[#0C1A17] shadow-sm'
                                    : 'bg-primary-900/[0.04] text-ink/65 hover:bg-primary-900/[0.08] dark:bg-white/[0.06] dark:text-primary-100/70'
                                    }`}
                                >
                                  Juz {juz}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-primary-900/[0.06] dark:border-primary-100/[0.08]">
              <Button type="button" variant="outline" onClick={handleBackAction}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>

              {step < WIZARD_STEPS.length - 1 ? (
                <Button type="button" variant="brass" onClick={goNext} className="font-bold text-[#0C1A17]">
                  Next <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" variant="brass" disabled={submitting || !canSubmitForm} className="font-bold text-[#0C1A17] gap-2">
                  <Sparkles className="h-4 w-4" />
                  {submitting ? 'Registering...' : 'Complete Registration'}
                </Button>
              )}
            </div>
          </form>

          {/* Existing Student Link */}
          <div className="mt-5 rounded-xl border border-primary-900/10 bg-primary-900/[0.02] p-3.5 text-center dark:border-primary-100/10 dark:bg-primary-100/[0.02]">
            <p className="text-xs text-ink/60 dark:text-primary-100/60">
              Already registered as a Student?{' '}
              <Link to="/login" className="font-semibold text-primary-600 hover:underline dark:text-brass-300">
                Sign in with your Student ID / ITS →
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
