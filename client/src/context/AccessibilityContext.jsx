import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AccessibilityContext = createContext(null);

const FONT_KEY = 'incredible-india-font-scale';
const CONTRAST_KEY = 'incredible-india-contrast';

const FONT_STEPS = [0, 1, 2];

function readFontScale() {
  const stored = Number(localStorage.getItem(FONT_KEY));
  return FONT_STEPS.includes(stored) ? stored : 0;
}

function readHighContrast() {
  return localStorage.getItem(CONTRAST_KEY) === 'on';
}

/**
 * Two persisted accessibility preferences: a three-step text size and a
 * high-contrast mode. Both are applied as classes on <html>, so the boot
 * script in index.html can paint them before React mounts.
 */
export function AccessibilityProvider({ children }) {
  const [fontScale, setFontScaleState] = useState(readFontScale);
  const [highContrast, setHighContrastState] = useState(readHighContrast);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('font-scale-1', fontScale === 1);
    root.classList.toggle('font-scale-2', fontScale === 2);
    localStorage.setItem(FONT_KEY, String(fontScale));
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
    localStorage.setItem(CONTRAST_KEY, highContrast ? 'on' : 'off');
  }, [highContrast]);

  const setFontScale = useCallback((value) => {
    setFontScaleState(FONT_STEPS.includes(value) ? value : 0);
  }, []);

  const toggleHighContrast = useCallback(() => {
    setHighContrastState((previous) => !previous);
  }, []);

  return (
    <AccessibilityContext.Provider value={{ fontScale, setFontScale, highContrast, toggleHighContrast }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within an AccessibilityProvider');
  return ctx;
}
