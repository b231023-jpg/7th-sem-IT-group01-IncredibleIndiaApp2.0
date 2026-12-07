import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ className = '', overHero = false }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`relative flex h-9 w-16 items-center rounded-full border transition-colors ${
        overHero ? 'border-white/25 bg-white/10' : 'border-stone bg-black/5 dark:border-white/15 dark:bg-white/5'
      } ${className}`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={`absolute top-1 flex h-7 w-7 items-center justify-center rounded-full shadow-sm ${
          overHero ? 'bg-white' : 'bg-white dark:bg-charcoal-800'
        }`}
        style={{ left: isDark ? 'calc(100% - 1.75rem - 0.25rem)' : '0.25rem' }}
      >
        {isDark ? <Moon size={14} className={overHero ? 'text-charcoal-950' : 'text-gold-300'} /> : <Sun size={14} className={overHero ? 'text-charcoal-950' : 'text-charcoal-700'} />}
      </motion.span>
    </button>
  );
}
