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

Exact Tailwind values (shade order is shown in each row):

| Family | Shades and hex values |
| --- | --- |
| `navy` | `50 #eef1f4`, `100 #dce5e8`, `200 #c3cdd5`, `300 #9ba9ba`, `400 #758397`, `500 #5c6e85`, `600 #40546d`, `700 #2b3e55`, `800 #1a2a40`, `900 #152239`, `950 #111c2e` |
| `porcelain`, `mist` | `porcelain #f5f4ef`, `mist #dce5e8` |
| `brass` | `50 #faf6ef`, `100 #f0e6d7`, `200 #e2d2ba`, `300 #cfb995`, `400 #bdaa87`, `500 #b49a70`, `600 #96815a`, `700 #786749`, `800 #5d503b`, `900 #463c2c` |
| `sage` | `50 #eef2ef`, `100 #dfe7e3`, `200 #c1d0c9`, `300 #9db4ab`, `400 #728d83`, `500 #526d66`, `600 #425a54`, `700 #344842`, `800 #293a35`, `900 #1f2e2a` |
| `slate` | `50 #f0f2f5`, `100 #e1e6eb`, `200 #c6cfd9`, `300 #a5b0bf`, `400 #8998ab`, `500 #758397`, `600 #5e6c80`, `700 #495568`, `800 #363f4d`, `900 #252c35` |
| `danger` | `50 #fef2f2`, `100 #fee2e2`, `200 #fecaca`, `300 #fca5a5`, `400 #f87171`, `500 #ef4444`, `600 #dc2626`, `700 #b91c1c`, `800 #991b1b`, `900 #7f1d1d` |
| `warning` | `50 #fffbeb`, `100 #fef3c7`, `200 #fde68a`, `300 #fcd34d`, `400 #fbbf24`, `500 #f59e0b`, `600 #d97706`, `700 #b45309`, `800 #92400e`, `900 #78350f` |

CSS variables in `client/src/index.css`: `--color-midnight #111c2e`, `--color-porcelain #f5f4ef`,
`--color-mist #dce5e8`, `--color-brass #b49a70`, `--color-sage #526d66`, `--color-slate #758397`,
`--color-danger #dc2626`, `--color-warning #d97706`. `--surface-page` resolves to `#f5f4ef` in
light mode and `#111c2e` in dark mode; `--surface-raised` resolves to white in light and
`rgba(255,255,255,0.04)` in dark mode.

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
- **Muted text floors:** light surfaces use `text-navy-800/70` or darker; supporting copy on midnight
  uses `text-porcelain/80` or brighter so small labels remain easy to read.
- **Dark mode is derived from midnight navy**, not neutral grey: page `navy-950`, raised surface
  `white/[0.04]`, border `white/10`, body text `porcelain`.
- Dialogs are native `<dialog>` with a labelled title, focus trap and Escape handling; reduced motion
  is respected globally.
- Every user-facing string lives in `client/src/i18n/locales/en.json`.

## Theme default

Light is the default on a first visit, whatever the operating system prefers. The boot script in
`client/index.html` and `ThemeContext.getInitialTheme()` both resolve the versioned
`incredible-india-theme-v2` value only: `light` unless the visitor explicitly saves `dark` with the
current toggle. The previous unversioned key is ignored because earlier releases could save the OS
dark preference as if it were the visitor's choice. The current toggle stores future explicit
choices under the versioned key. Dark mode remains available from the toggle and is built from
midnight navy, never neutral grey.

`vite.config.js` sets `skipWaiting`, `clientsClaim` and `cleanupOutdatedCaches` on the Workbox
service worker so a deploy cannot serve a stale stylesheet.

## Surface rhythm (light)

- Page background: porcelain. Never navy on a light page.
- Sections alternate porcelain, white and cool mist; cards are white or porcelain with a thin mist
  border and `shadow-sm`.
- Midnight navy is limited to the navigation bar, the footer, the cinematic hero
  overlay, one or two dark feature/CTA bands per page, and the dashboard/provider/admin sidebars.
- Navbar and footer share the midnight surface, brass compass mark and bright porcelain links.
- Dark-band cards use raised navy surfaces with porcelain copy; supporting text stays bright enough
  to read at small sizes. Brass-filled CTAs provide the primary action on dark surfaces.
- Brass is sparing: one accent CTA per view, thin rules, icons, small badges, hover accents.
- Sage belongs to nature, sustainability and hidden-gem accents; slate to secondary/muted UI.
- Chips use white with navy text in light mode and raised navy with porcelain text in dark mode.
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

## Community components

The community uses the same tokens as the rest of the product: porcelain page, white cards with
thin mist borders, navy text, sage board chips, slate metadata and one brass CTA per view.

| Component | Visual rules |
| --- | --- |
| Feed layout | Max-width three-column grid on desktop (`16rem` boards / fluid feed / `20rem` panel). The board list and panel are sticky below the navbar. Tablet drops the right panel; mobile stacks to one column. |
| Board sidebar | White card, search field at the top, collapsible section labels in uppercase tracking, active board as a navy pill, post counts in slate. Unread/zero counts stay quiet. |
| Sort bar | Mist-filled segmented control; active tab is a white raised chip (navy chip in dark mode). Filters are compact selects. The bar sticks under the navbar on mobile. |
| Post card | White card, `rounded-card`, thin mist border. Vote column is a separate narrow column with a bordered up-arrow button and the score; board chip is sage; Official uses brass, Demo uses an outlined sage badge. Title in display type, preview in navy/90, images in a 1- or 2-column rounded grid. Footer actions are ghost buttons with icons. Cards are identical in light and dark apart from surface/border tokens. |
| Vote button | 40 px minimum target, up-arrow only, `aria-pressed`, brass when voted, score announced through a polite live region. No downvote. |
| Comment tree | Indent guides use a 2 px mist border; each level adds one guide and caps at three. Comment bodies use the same sanitised prose styles as posts. Collapse, reply, edit and delete are quiet text buttons. Best/New/Old uses the same segmented control as the feed. |
| Composer | Page with a white card, type tabs, board/title/body fields, a dashed drop zone, thumbnails with remove controls and a required alt-text field per image. The single brass action is Publish/Save. |
| Board panel | White card with a display-serif board name, description, rules list with sage bullets, follower count and a brass Create post button. |
| Badges | Official: brass-100/brass-800 (dark: brass-500/15 + brass-200). Demo: outlined sage. Language/destination: mist or white with navy text at 10 px uppercase. Badges never carry meaning by colour alone; each has a text label. |
| Empty/error/loading | `EmptyState`/`ErrorState` inside the feed column; skeletons mirror the card footprint (vote column, title bar, three text lines, image block) so layout does not jump. |
| Drawer and dialogs | Navy-tinted overlay at 40–50%, white surface, focus trapped, Escape closes, labelled close button. Mobile board drawer slides from the inline-start edge and mirrors in RTL. |
| RTL | Use logical properties (`ms-`, `me-`, `start-`, `end-`) so the vote column, drawer, chips and footer actions mirror without extra CSS. |

Community pages keep one brass primary action per view: Create post on the feed, Publish on the
composer, Save on an edit. Report, Save, Share and Reply are ghost actions. Muted metadata uses
`navy-800/70` or slate-600, never slate-500 at small sizes.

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
