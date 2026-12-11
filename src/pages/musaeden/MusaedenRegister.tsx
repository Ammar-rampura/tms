import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  UserCheck,
  MapPin,
  Mail,
  Phone,
  User,
  Hash,
  Calendar,
  Award,
  Layers,
  Check,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Label, FieldError } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MusaedenCredentialCard } from '@/components/MusaedenCredentialCard'
import { db } from '@/lib/db'
import type { Musaeden } from '@/types'
import { toast } from 'sonner'

const BATCH_OPTIONS = ['Morning', 'Kibar', 'Evening', 'Atfaal'] as const

const schema = z.object({
  name: z.string().min(2, 'Full name is required'),
  its: z.string().regex(/^\d{8}$/, 'ITS number must be exactly 8 digits'),
  gender: z.enum(['Male', 'Female']),
  age: z.coerce.number().int().min(10, 'Enter a valid age').max(100, 'Enter a valid age'),
  sanadYear: z.string().min(2, 'Sanad Year is required'),
  batches: z.array(z.string()).min(1, 'Select at least one batch'),
  sinceKhidmat: z.string().min(2, 'Since Khidmat (Joining Academic Year) is required'),
  mobile: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email address').optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
})

type FormValues = z.infer<typeof schema>

const WIZARD_STEPS = [
  { title: 'Personal Identity', subtitle: 'Enter full name, 8-digit ITS number, gender, and age' },
  { title: 'Khidmat & Batch Details', subtitle: 'Provide Sanad Year, Joining Academic Year, and batches' },
  { title: 'Contact & Address', subtitle: 'Provide phone number and optional email or address' },
]

const stepFields: (keyof FormValues)[][] = [
  ['name', 'its', 'gender', 'age'],
  ['sanadYear', 'sinceKhidmat', 'batches'],
  ['mobile', 'email', 'address'],
]

export function MusaedenRegister() {
  const [step, setStep] = useState(0)
  const [createdMusaed, setCreatedMusaed] = useState<Musaeden | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [canSubmitForm, setCanSubmitForm] = useState(false)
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
    defaultValues: { gender: 'Male', batches: [] },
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

  const gender = watch('gender')
  const selectedBatches = watch('batches') || []

  function toggleBatch(batch: string) {
    const next = selectedBatches.includes(batch)
      ? selectedBatches.filter((b) => b !== batch)
      : [...selectedBatches, batch]
    setValue('batches', next, { shouldValidate: true })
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
      const musaed = await db.registerMusaeden({
        name: values.name,
        its: values.its,
        gender: values.gender,
        age: values.age,
        sanadYear: values.sanadYear,
        batches: values.batches,
        sinceKhidmat: values.sinceKhidmat,
        mobile: values.mobile,
        email: values.email || undefined,
        address: values.address || undefined,
      })
      setCreatedMusaed(musaed)
      toast.success('Musaed registered successfully!')
    } catch (err) {
      console.error('Musaed registration error:', err)
      toast.error(err instanceof Error ? err.message : 'Something went wrong. Please make sure the musaeden table exists in Supabase.')
    } finally {
      setSubmitting(false)
    }
  }

  if (createdMusaed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-16 dark:bg-primary-900">
        <MusaedenCredentialCard musaed={createdMusaed} onDone={() => navigate('/login')} />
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
        <Link
          to="/login"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-brass-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to login
        </Link>

        {/* Header */}
        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#173832] to-[#0E2420] border border-brass-400/30 text-brass-300 shadow-soft">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Musaeden Registration
            </h1>
            <p className="text-xs sm:text-sm text-brass-200/80">
              Step {step + 1} of {WIZARD_STEPS.length} • {progressPct}% Complete
            </p>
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

                {/* STEP 0: Identity */}
                {step === 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Label>Full Name</Label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" autoFocus placeholder="e.g. Mulla Mustafa Bhai" {...register('name')} error={!!errors.name} />
                      </div>
                      <FieldError>{errors.name?.message}</FieldError>
                    </div>

                    <div>
                      <Label>ITS Number</Label>
                      <div className="relative">
                        <Hash className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="8-digit ITS number" {...register('its')} error={!!errors.its} />
                      </div>
                      <FieldError>{errors.its?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Gender</Label>
                      <Select value={gender} onValueChange={(v) => setValue('gender', v as 'Male' | 'Female')}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="sm:col-span-2">
                      <Label>Age</Label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" type="number" min={10} max={100} placeholder="e.g. 24" {...register('age')} error={!!errors.age} />
                      </div>
                      <FieldError>{errors.age?.message}</FieldError>
                    </div>
                  </div>
                )}

                {/* STEP 1: Khidmat & Batch */}
                {step === 1 && (
                  <div className="space-y-4">
                    <div>
                      <Label>Sanad Year</Label>
                      <div className="relative">
                        <Award className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" autoFocus placeholder="e.g. 1445 H / 2024" {...register('sanadYear')} error={!!errors.sanadYear} />
                      </div>
                      <FieldError>{errors.sanadYear?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Since Khidmat <span className="text-xs text-ink/50 dark:text-primary-100/50 font-normal">(Joining Academic Year)</span></Label>
                      <div className="relative">
                        <Calendar className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="e.g. 1444 H / 2023" {...register('sinceKhidmat')} error={!!errors.sinceKhidmat} />
                      </div>
                      <FieldError>{errors.sinceKhidmat?.message}</FieldError>
                    </div>

                    <div>
                      <Label className="flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-ink/50 dark:text-primary-100/50" />
                        <span>Batch <span className="text-xs text-ink/50 dark:text-primary-100/50 font-normal">(Select one or more)</span></span>
                      </Label>
                      <div className="mt-1.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {BATCH_OPTIONS.map((batch) => {
                          const isSelected = selectedBatches.includes(batch)
                          return (
                            <button
                              key={batch}
                              type="button"
                              onClick={() => toggleBatch(batch)}
                              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                                isSelected
                                  ? 'border-brass-400 bg-brass-500/15 text-brass-700 dark:bg-brass-500/20 dark:text-brass-200 shadow-sm'
                                  : 'border-primary-900/15 dark:border-primary-100/15 bg-transparent text-ink/70 hover:bg-primary-900/[0.04] dark:text-primary-100/70 dark:hover:bg-primary-100/[0.06]'
                              }`}
                            >
                              <span
                                className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                                  isSelected
                                    ? 'border-brass-500 bg-brass-500 text-primary-900'
                                    : 'border-ink/30 dark:border-primary-100/30'
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                              <span>{batch}</span>
                            </button>
                          )
                        })}
                      </div>
                      <FieldError>{errors.batches?.message}</FieldError>
                    </div>
                  </div>
                )}

                {/* STEP 2: Contact & Address */}
                {step === 2 && (
                  <div className="space-y-4">
                    <div>
                      <Label>Phone Number</Label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" autoFocus placeholder="10-digit mobile number" {...register('mobile')} error={!!errors.mobile} />
                      </div>
                      <FieldError>{errors.mobile?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Email Address <span className="text-xs text-ink/40 dark:text-primary-100/40 font-normal">(Optional)</span></Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" type="email" placeholder="name@example.com" {...register('email')} error={!!errors.email} />
                      </div>
                      <FieldError>{errors.email?.message}</FieldError>
                    </div>

                    <div>
                      <Label>Address <span className="text-xs text-ink/40 dark:text-primary-100/40 font-normal">(Optional)</span></Label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink/35 dark:text-primary-100/35" />
                        <Input className="pl-10" placeholder="City, Mohalla / Area" {...register('address')} error={!!errors.address} />
                      </div>
                      <FieldError>{errors.address?.message}</FieldError>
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
                  {submitting ? 'Registering...' : 'Register as Musaed'}
                </Button>
              )}
            </div>
          </form>

          {/* Already registered existing profile link */}
          <div className="mt-5 rounded-xl border border-primary-900/10 bg-primary-900/[0.02] p-3.5 text-center dark:border-primary-100/10 dark:bg-primary-100/[0.02]">
            <p className="text-xs text-ink/60 dark:text-primary-100/60">
              Already registered as a Musaed?{' '}
              <Link to="/login" className="font-semibold text-primary-600 hover:underline dark:text-brass-300">
                Sign in to your Musaeden Panel →
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
