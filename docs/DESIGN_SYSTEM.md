# Incredible India — Design System

Direction: **modern Indian luxury with a cool contemporary travel feel** — premium, calm, editorial.
This file is the source of truth for colour, type, radius, shadow and contrast. Every new screen
must use these tokens and fonts from the start.

## Colour tokens

Defined in `client/tailwind.config.js`; the base values are mirrored as CSS variables in
`client/src/index.css` and as a JS mirror in `client/src/utils/palette.js` (only for values that
cannot be expressed as a CSS class, such as the Razorpay checkout theme or a Leaflet marker).

| Token | Hex | Role |
| --- | --- | --- |
| `navy-950` (midnight) | `#111c2e` | Primary dark surface, navigation, footers, dark-mode page |
| `navy-900` / `navy-800` | `#152239` / `#1a2a40` | Raised dark surfaces, dark headings |
| `porcelain` | `#f5f4ef` | Main page background, light text on midnight |
| `mist` | `#dce5e8` | Secondary backgrounds, quiet sections, default border |
| `brass-500` (champagne) | `#b49a70` | Premium accent: fills, thin rules, icons, focus ring |
| `brass-300` | `#cfb995` | Brass text/icons **on midnight only** |
| `brass-700` | `#786749` | Brass **icons and star numerals only** on light (4.97:1); never small body/label text |
| `sage-500` (forest) | `#526d66` | Nature, sustainability, supporting accents |
| `slate-500` (slate blue) | `#758397` | Secondary accent — large text and icons only |
| `danger-700`, `danger-50` | `#b91c1c`, `#fef2f2` | Errors, destructive actions |
| `warning-900`, `warning-50` | `#78350f`, `#fffbeb` | Caution, private/unavailable notices |

Intended visible-page distribution: **~65% porcelain and light neutrals, ~25% midnight navy,
~7% sage + slate, ~3% brass**.

Status colours are semantic (`danger`, `warning`) — never `red-*` or `amber-*` in components.
The legacy aliases (`brand-*`, `saffron-*`, `jade-*`, `stone-*`) were removed from the Tailwind
config; nothing uses them any more.

## Typography

| Role | Font | Notes |
| --- | --- | --- |
| Headings, page titles, card titles, quotes | **Cormorant Garamond** (`font-display`) | Weights 400–700; `text-wrap: balance` on h1–h4 |
| Body, UI, buttons, menus, labels, tables | **Manrope** (`font-sans`) | Weights 400–800; body is `antialiased` |

Both are loaded in `client/index.html` with `display=swap` and preconnect. The stacks include
Noto fallbacks for the scripts already supported (Bengali, Devanagari, Gujarati, Gurmukhi, Kannada,
Malayalam, Odia, Tamil, Telugu, Nastaliq Urdu). Phase F adds the remaining scripts and loads their
Noto families on demand. Do not introduce a third typeface.

## Radius scale

| Token | Value | Use |
| --- | --- | --- |
| `rounded-control` | 0.875rem | Buttons, inputs, chips, small cards, dialog rows |
| `rounded-card` | 1.5rem | Cards, panels, dialogs, media frames |
| `rounded-full` | — | Avatars, icon buttons, pills, counters only |

## Shadow scale

| Token | Use |
| --- | --- |
| `shadow-sm` | Resting cards and controls |
| `shadow-raise` / `shadow-raise-dark` | Hover elevation only |
| `shadow-glass` / `shadow-glass-dark` | Dialogs and floating panels |

No `shadow-md`, `shadow-lg`, `shadow-xl` or `shadow-2xl` in components (build-time only through
the scale above).

## Usage rules

- **Palette classes keep the hyphen:** always `family-shade` (`bg-navy-950`, `text-brass-500`, `border-danger-200`). A missing hyphen (`bg-navy950`) is not a generated class and renders nothing.
- **Inverted contexts are intentional:** navy text on a light surface in dark mode happens only as `dark:bg-porcelain dark:text-navy-950` (primary buttons) and `dark:bg-brass-500 dark:text-navy-900` (logo badge). They are correct and exempt from the contrast audit.
- **Brass on porcelain never carries text.** Brass is a fill (with navy text on it), a border, an
  icon, a thin rule, a small badge or a star numeral. Eyebrow labels are navy, not brass. Brass text
  is allowed only on midnight (`brass-300`).
- **Slate on porcelain is limited to large text and icons.** Small copy uses navy or `navy-800/70`.
- **Muted text floors:** `text-navy-800/70`, `text-navy-900/65`, `text-navy-950/65`,
  `text-porcelain/50`. Anything lower fails AA and must not be added.
- **Dark mode is derived from midnight navy**, not neutral grey: page `navy-950`, raised surface
  `white/[0.04]`, border `white/10`, body text `porcelain`.
- Dialogs are native `<dialog>` with a labelled title, focus trap and Escape handling; reduced motion
  is respected globally.
- Every user-facing string lives in `client/src/i18n/locales/en.json`.

## Theme default

Light is the default on a first visit, whatever the operating system prefers. The boot script in
`client/index.html` and `ThemeContext.getInitialTheme()` both resolve the saved
`incredible-india-theme` value only: `light` unless the visitor explicitly saved `dark`. Dark mode
remains available from the toggle and is built from midnight navy, never neutral grey.

`vite.config.js` sets `skipWaiting`, `clientsClaim` and `cleanupOutdatedCaches` on the Workbox
service worker so a deploy cannot serve a stale stylesheet.

## Surface rhythm (light)

- Page background: porcelain. Never navy on a light page.
- Sections alternate porcelain, white and cool mist; cards are white or porcelain with a thin mist
  border and `shadow-sm`.
- Midnight navy is limited to the navigation bar (over the hero), the footer, the cinematic hero
  overlay, one or two dark feature/CTA bands per page, and the dashboard/provider/admin sidebars.
- Brass is sparing: one accent CTA per view, thin rules, icons, small badges, hover accents.
- Sage belongs to nature, sustainability and hidden-gem accents; slate to secondary/muted UI.
- No heavy gradients, no glassmorphism (`backdrop-blur` on surfaces), no oversized pills, no
  entrance animation. Cards are visible on first paint — they do not wait for an intersection
  observer.

## Buttons

| Class | Look | Use |
| --- | --- | --- |
| `.btn-primary` | navy fill, porcelain text (porcelain fill, navy text in dark) | the normal primary action |
| `.btn-secondary` | navy outline, transparent | the second action on a light surface |
| `.btn-accent` | brass fill, navy text | the single brass CTA per view (hero, dashboard) |
| `.btn-on-dark` | porcelain outline on navy/photo | any secondary action on a dark band |
| `.btn-ghost` | text only | quiet inline actions |

Navy fills never sit on navy bands; use `.btn-accent` or `.btn-on-dark` there.

## Contrast notes (WCAG AA)

| Pair | Ratio | Allowed |
| --- | --- | --- |
| porcelain on navy-950 | 15.5:1 | any text |
| navy-800/70 on porcelain | 5.25:1 | small text |
| navy-900/65 on porcelain | 4.85:1 | small text |
| navy-950/65 on porcelain | 5.14:1 | small text |
| brass-300 on navy-950 | 8.97:1 | any text |
| brass-500 on navy-950 | 6.34:1 | any text |
| brass-700 on porcelain | 4.97:1 | small text |
| sage-700 on porcelain | 8.86:1 | any text |
| slate-600 on porcelain | 4.85:1 | small text |
| danger-700 on danger-50 | 5.91:1 | any text |
| danger-300 on navy-950 | 9.00:1 | any text |
| warning-900 on warning-50 | 8.75:1 | any text |

`slate-500` on porcelain is **3.5:1** and is therefore limited to large text and icons. It is not
allowed for small copy.

## Illustration palette (intentional exception)

`client/src/components/visuals/Scene.jsx` contains a hand-authored travel-poster palette (deep
greens, lake blues, fort browns) for the illustrated destination fallback. These are artwork, not UI
tokens, and are intentionally outside the token set; the shared brass sun glow uses `palette.js`.
If the illustrations are ever retouched, keep them in the same muted, low-saturation family.
