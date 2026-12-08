/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          50: '#f2f4f1',
          100: '#e3e8e2',
          200: '#cbd4cc',
          300: '#a9b6ab',
          400: '#819286',
          500: '#627468',
          600: '#4d5f53',
          700: '#3c4c41',
          800: '#2f3c34',
          900: '#2b3730',
          950: '#29362f',
        },
        ivory: '#f5f2ea',
        stone: '#e8e4da',
        // Navbar chrome: a warm near-black that reads as charcoal, not green.
        'warm-charcoal': '#292a27',
        gold: {
          50: '#fbf8f1',
          100: '#f4ecdd',
          200: '#e8d9bf',
          300: '#d8c4a1',
          400: '#c5ae85',
          500: '#b49a70',
          600: '#99805b',
          700: '#7b6547',
          800: '#5f4e38',
          900: '#463a2a',
        },
        // Status colours are semantic tokens, never raw Tailwind palettes.
        // The values keep the contrast ratios these states had before.
        danger: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        warning: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        success: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"Noto Sans Bengali"', '"Noto Sans Devanagari"', '"Noto Sans Gujarati"', '"Noto Sans Gurmukhi"', '"Noto Sans Kannada"', '"Noto Sans Malayalam"', '"Noto Sans Oriya"', '"Noto Sans Tamil"', '"Noto Sans Telugu"', '"Noto Nastaliq Urdu"', '"Noto Sans Meetei Mayek"', '"Noto Sans Ol Chiki"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Manrope"', '"Noto Sans Bengali"', '"Noto Sans Devanagari"', '"Noto Sans Gujarati"', '"Noto Sans Gurmukhi"', '"Noto Sans Kannada"', '"Noto Sans Malayalam"', '"Noto Sans Oriya"', '"Noto Sans Tamil"', '"Noto Sans Telugu"', '"Noto Nastaliq Urdu"', '"Noto Sans Meetei Mayek"', '"Noto Sans Ol Chiki"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '1.5rem',
        control: '0.875rem',
      },
      boxShadow: {
        // Three-step elevation scale. No other shadow sizes are used.
        glass: '0 18px 50px rgba(41, 54, 47, 0.10)',
        'glass-dark': '0 18px 50px rgba(0, 0, 0, 0.28)',
        raise: '0 12px 30px rgba(41, 54, 47, 0.14)',
        'raise-dark': '0 12px 30px rgba(0, 0, 0, 0.40)',
      },
      backdropBlur: {
        glass: '16px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-16px) rotate(2deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        aurora: {
          '0%, 100%': { transform: 'translate(0%, 0%) scale(1)' },
          '33%': { transform: 'translate(4%, -6%) scale(1.08)' },
          '66%': { transform: 'translate(-3%, 4%) scale(0.96)' },
        },
        'aurora-reverse': {
          '0%, 100%': { transform: 'translate(0%, 0%) scale(1)' },
          '33%': { transform: 'translate(-5%, 5%) scale(1.05)' },
          '66%': { transform: 'translate(3%, -4%) scale(0.98)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: 0.55 },
          '50%': { opacity: 1 },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'gradient-shift': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 9s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        aurora: 'aurora 18s ease-in-out infinite',
        'aurora-reverse': 'aurora-reverse 22s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 3.5s ease-in-out infinite',
        'spin-slow': 'spin-slow 40s linear infinite',
        'gradient-shift': 'gradient-shift 6s ease infinite',
      },
    },
  },
  plugins: [],
};
