import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`relative flex h-9 w-16 items-center rounded-full border border-stone bg-ivory transition-colors dark:border-white/20 dark:bg-white/10 ${className}`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-warm-charcoal/10 dark:bg-charcoal-800"
        style={{ left: isDark ? 'calc(100% - 1.75rem - 0.25rem)' : '0.25rem' }}
      >
        {isDark ? <Moon size={14} className="text-gold-600 dark:text-gold-300" /> : <Sun size={14} className="text-warm-charcoal" />}
      </motion.span>
    </button>
  );
}
