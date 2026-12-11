import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let frame: number
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(eased * target))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, duration])
  return value
}

interface StatsCardProps {
  label: string
  value: number
  prefix?: string
  suffix?: string
  icon: LucideIcon
  tone?: 'primary' | 'brass' | 'neutral' | 'destructive'
  index?: number
}

const iconTones = {
  primary: 'bg-primary-600/12 text-primary-700 dark:bg-primary-500/20 dark:text-primary-200 border-primary-600/20',
  brass: 'bg-brass-500/15 text-brass-700 dark:bg-brass-400/20 dark:text-brass-300 border-brass-500/25',
  neutral: 'bg-ink/8 text-ink/80 dark:bg-white/10 dark:text-primary-100 border-ink/10 dark:border-white/15',
  destructive: 'bg-red-500/12 text-red-600 dark:bg-red-500/20 dark:text-red-300 border-red-500/25',
}

const topBarTones = {
  primary: 'bg-primary-600',
  brass: 'bg-brass-500',
  neutral: 'bg-ink/60 dark:bg-primary-300/50',
  destructive: 'bg-red-500',
}

export function StatsCard({ label, value, prefix = '', suffix = '', icon: Icon, tone = 'primary', index = 0 }: StatsCardProps) {
  const animated = useCountUp(value)
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -2 }}
      className="card-surface relative overflow-hidden p-5 transition-shadow hover:shadow-md"
    >
      <div className={cn('absolute inset-x-0 top-0 h-1', topBarTones[tone])} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink/50 dark:text-primary-100/50">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-ink dark:text-primary-50">
            {prefix}
            {animated.toLocaleString('en-IN')}
            {suffix}
          </p>
        </div>
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border', iconTones[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  )
}
