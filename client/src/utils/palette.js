/**
 * JS mirror of the design tokens in tailwind.config.js / index.css.
 *
 * Only use this where a JS value is unavoidable: the Razorpay checkout theme,
 * the Leaflet marker markup, and inline SVG gradients. Everywhere else use the
 * Tailwind token classes. Keep the values identical to the CSS variables.
 */
export const PALETTE = {
  charcoal: {
    950: '#29362f',
    900: '#2b3730',
    800: '#2f3c34',
    700: '#3c4c41',
    500: '#627468',
  },
  'warm-charcoal': '#292a27',
  ivory: '#f5f2ea',
  stone: '#e8e4da',
  gold: {
    300: '#d8c4a1',
    500: '#b49a70',
    700: '#7b6547',
  },
  sage: {
    500: '#849184',
    700: '#58645a',
  },
  success: {
    600: '#16a34a',
    700: '#15803d',
  },
};

export default PALETTE;
