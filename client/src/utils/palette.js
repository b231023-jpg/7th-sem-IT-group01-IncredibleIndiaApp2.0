/**
 * JS mirror of the design tokens in tailwind.config.js / index.css.
 *
 * Only use this where a JS value is unavoidable: the Razorpay checkout theme,
 * the Leaflet marker markup, and inline SVG gradients. Everywhere else use the
 * Tailwind token classes. Keep the values identical to the CSS variables.
 */
export const PALETTE = {
  navy: {
    950: '#111c2e',
    900: '#152239',
    800: '#1a2a40',
  },
  porcelain: '#f5f4ef',
  mist: '#dce5e8',
  brass: {
    300: '#cfb995',
    500: '#b49a70',
    700: '#786749',
  },
  sage: {
    500: '#526d66',
  },
  slate: {
    500: '#758397',
  },
};

export default PALETTE;
