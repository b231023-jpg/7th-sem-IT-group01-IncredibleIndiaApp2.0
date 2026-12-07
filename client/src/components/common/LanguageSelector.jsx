import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Globe, Check } from 'lucide-react';
import { LANGUAGES } from '../../i18n';

export default function LanguageSelector({ compact = false }) {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const activeLanguage = i18n.resolvedLanguage || i18n.language;
  const current = LANGUAGES.find((l) => l.code === activeLanguage) || LANGUAGES[0];

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('language.selectLanguage')}
        className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-warm-charcoal transition-colors hover:bg-ivory dark:text-ivory dark:hover:bg-white/10"
      >
        <Globe size={16} />
        <span className={compact ? 'sr-only' : 'hidden sm:inline'}>{current.native}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: reduceMotion ? 0 : 0.15 }}
            className="absolute end-0 z-50 mt-2 max-h-[70vh] w-52 overflow-y-auto rounded-card border border-stone bg-white p-1 text-warm-charcoal shadow-sm dark:border-stone/15 dark:bg-warm-charcoal dark:text-ivory"
          >
            {LANGUAGES.map((lang) => (
              <li key={lang.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={lang.code === current.code}
                  onClick={() => {
                    i18n.changeLanguage(lang.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-control px-3 py-2 text-sm transition-colors hover:bg-ivory dark:hover:bg-white/10 ${
                    lang.code === current.code ? 'bg-ivory font-semibold dark:bg-white/10' : ''
                  }`}
                >
                  <span className="flex flex-col items-start leading-tight">
                    <span>{lang.native}</span>
                    <span className="text-xs text-warm-charcoal/70 dark:text-ivory/75">{lang.label}</span>
                  </span>
                  {lang.code === current.code && <Check size={14} className="text-gold-600 dark:text-gold-300" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
