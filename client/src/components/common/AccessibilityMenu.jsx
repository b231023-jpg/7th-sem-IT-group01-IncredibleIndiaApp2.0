import { useEffect, useRef, useState } from 'react';
import { Accessibility, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAccessibility } from '../../context/AccessibilityContext';

const SIZES = [
  { value: 0, labelKey: 'a11y.sizeNormal', size: 'text-sm' },
  { value: 1, labelKey: 'a11y.sizeLarge', size: 'text-base' },
  { value: 2, labelKey: 'a11y.sizeLarger', size: 'text-lg' },
];

export default function AccessibilityMenu({ overHero = false, className = '' }) {
  const { t } = useTranslation();
  const { fontScale, setFontScale, highContrast, toggleHighContrast } = useAccessibility();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="accessibility-panel"
        aria-label={t('a11y.open')}
        className={`flex h-9 w-9 items-center justify-center rounded-control border transition-colors ${
          overHero
            ? 'border-white/25 text-white hover:bg-white/10'
            : 'border-stone text-charcoal-800 hover:bg-black/5 dark:border-white/15 dark:text-ivory dark:hover:bg-white/10'
        }`}
      >
        <Accessibility size={17} aria-hidden="true" />
      </button>

      {open && (
        <div
          id="accessibility-panel"
          className="absolute end-0 z-50 mt-2 w-64 rounded-card border border-stone bg-white p-4 text-charcoal-950 shadow-glass dark:border-white/10 dark:bg-charcoal-950 dark:text-ivory"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-charcoal-800/80 dark:text-gold-300">
            {t('a11y.textSize')}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-label={t('a11y.textSize')}>
            {SIZES.map((option) => {
              const active = fontScale === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFontScale(option.value)}
                  aria-pressed={active}
                  className={`flex min-h-[44px] flex-col items-center justify-center rounded-control border text-xs font-medium transition-colors ${
                    active
                      ? 'border-charcoal-950 bg-charcoal-950 text-ivory'
                      : 'border-stone bg-white text-charcoal-800 hover:border-charcoal-950/40'
                  }`}
                >
                  <span aria-hidden="true" className={option.size}>
                    A
                  </span>
                  <span className="mt-0.5">{t(option.labelKey)}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone pt-3">
            <span className="text-sm font-medium">{t('a11y.highContrast')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={highContrast}
              onClick={toggleHighContrast}
              aria-label={t('a11y.highContrast')}
              className={`flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
                highContrast ? 'border-charcoal-950 bg-charcoal-950' : 'border-charcoal-950/25 bg-ivory'
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full bg-white transition-transform ${
                  highContrast ? 'translate-x-5' : 'translate-x-0'
                }`}
              >
                {highContrast && <Check size={10} className="text-charcoal-950" aria-hidden="true" />}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
