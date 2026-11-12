import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { motion } from 'framer-motion'

export function DarkModeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className={`relative inline-flex h-9 w-16 cursor-pointer items-center rounded-full border border-white/20 dark:border-primary-100/20 bg-black/40 dark:bg-black/60 p-1 backdrop-blur-md transition-colors hover:border-brass-400 focus:outline-none ${className || ''}`}
    >
      <motion.div
        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#173832] dark:bg-brass-500 shadow-md border border-white/10"
        animate={{ x: isDark ? 28 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        {isDark ? (
          <Moon className="h-4 w-4 text-[#0C1A17]" />
        ) : (
          <Sun className="h-4 w-4 text-brass-300" />
        )}
      </motion.div>
    </button>
  )
}
