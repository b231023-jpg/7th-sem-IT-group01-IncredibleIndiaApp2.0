# Incredible India — Design System

Direction: **Quiet Indian Luxury** — bright, spacious and editorial, with evergreen charcoal,
champagne gold and muted sage used sparingly. White and warm ivory dominate every public page.
This file is the source of truth for colour, type, radius, shadow, contrast and the scroll-title
animation.

## Colour tokens

Defined in `client/tailwind.config.js`; the base values are mirrored as CSS variables in
`client/src/index.css` and as a JS mirror in `client/src/utils/palette.js` (only for values that
cannot be expressed as a CSS class, such as the Razorpay checkout theme or a Leaflet marker).

| Token | Hex | Role |
| --- | --- | --- |
| `white` | `#ffffff` | Primary page and card background |
| `ivory` | `#f5f2ea` | Alternate sections, quiet panels and light text on charcoal |
| `charcoal-950` (evergreen charcoal) | `#29362f` | Headings, navigation, primary text, dark-mode page |
| `charcoal-900` / `charcoal-800` | `#2b3730` / `#2f3c34` | Raised dark surfaces and muted light-surface text |
| `gold-500` (champagne gold) | `#b49a70` | Premium accent: fills, borders, rules, icons, underlines |
| `gold-300` | `#d8c4a1` | Gold icons/text **on charcoal only** |
| `gold-50` / `gold-100` | `#fbf8f1` / `#f4ecdd` | Quiet gold-tinted badges and notices |
| `sage-500` (muted sage) | `#849184` | Nature/sustainability icons, borders, selected fills |
| `sage-100` / `sage-200` | `#e5ebe4` / `#ccd8cb` | Selected-state and sustainability backgrounds with charcoal text |
| `stone` | `#e8e4da` | Borders, dividers and quiet backgrounds |
| `danger-700`, `danger-50` | `#b91c1c`, `#fef2f2` | Errors, destructive actions |
| `warning-900`, `warning-50` | `#78350f`, `#fffbeb` | Caution, private/unavailable notices |
| `success-700`, `success-100` | `#15803d`, `#dcfce7` | Success/completed states, visibly green and distinct from sage |

Exact Tailwind values:

| Family | Shades and hex values |
| --- | --- |
| `charcoal` | `50 #f2f4f1`, `100 #e3e8e2`, `200 #cbd4cc`, `300 #a9b6ab`, `400 #819286`, `500 #627468`, `600 #4d5f53`, `700 #3c4c41`, `800 #2f3c34`, `900 #2b3730`, `950 #29362f` |
| `ivory`, `stone` | `ivory #f5f2ea`, `stone #e8e4da` |
| `gold` | `50 #fbf8f1`, `100 #f4ecdd`, `200 #e8d9bf`, `300 #d8c4a1`, `400 #c5ae85`, `500 #b49a70`, `600 #99805b`, `700 #7b6547`, `800 #5f4e38`, `900 #463a2a` |
| `sage` | `50 #f3f6f2`, `100 #e5ebe4`, `200 #ccd8cb`, `300 #adbdac`, `400 #95a795`, `500 #849184`, `600 #6d7a6e`, `700 #58645a`, `800 #465149`, `900 #354038` |
| `danger` | `50 #fef2f2`, … `700 #b91c1c`, … `900 #7f1d1d` |
| `warning` | `50 #fffbeb`, … `900 #78350f` |
| `success` | `50 #f0fdf4`, `100 #dcfce7`, … `700 #15803d`, … `900 #14532d` |

CSS variables in `client/src/index.css`: `--color-charcoal #29362f`, `--color-ivory #f5f2ea`,
`--color-stone #e8e4da`, `--color-gold #b49a70`, `--color-sage #849184`,
`--color-danger #dc2626`, `--color-warning #d97706`, `--color-success #15803d`.
`--surface-page` is `#ffffff` in light mode and `#29362f` in dark mode; `--surface-raised` is white
in light and `rgba(255,255,255,0.04)` in dark mode.

The old `navy`, `brass`, `porcelain`, `mist`, `slate` and “midnight” tokens are removed. There is no
blue or indigo UI palette. The only intentional non-token colours are the hand-authored
`Scene.jsx` travel-poster artwork described below.

## Typography

| Role | Font | Notes |
| --- | --- | --- |
| Headings, page titles, section titles, editorial headings | **Cormorant Garamond** (`font-display`) | Weights 400–700; `text-wrap: balance` on h1–h4 |
| Body, navigation, buttons, forms, labels, menus, tables, dashboards | **Manrope** (`font-sans`) | Weights 400–800; body is `antialiased` |

Both are loaded in `client/index.html` with `display=swap` and preconnect. The stacks include Noto
fallbacks for Bengali, Devanagari, Gujarati, Gurmukhi, Kannada, Malayalam, Odia, Tamil, Telugu and
Nastaliq Urdu. Do not introduce a third typeface.

## Usage rules

- **Gold never carries text on white or ivory.** It is a fill (with charcoal text), border, rule,
  icon or underline. Gold text is allowed only on charcoal (`gold-300`).
- **Sage is not small text on white.** Use `sage-500` for icons/borders, and `sage-100/200` fills
  with charcoal text for selected states. Large sage numerals are allowed at the documented ratio
  below.
- **Muted body text** on white/ivory uses `text-charcoal-800/80` or darker. Do not drop below the
  measured floor for small labels.
- **One primary gold button per view.** `.btn-accent` is the single champagne CTA. Other actions use
  `.btn-primary` (charcoal fill), `.btn-secondary`, `.btn-on-dark` or `.btn-ghost`.
- **Status colour is semantic.** Errors use `danger-*`, caution `warning-*`, success `success-*`.
  Success is green and visibly different from sage. Never use raw `red-*`, `amber-*` or `green-*`
  in components.
- **Dark mode derives from evergreen charcoal**: page `charcoal-950`, raised surface
  `white/[0.04]`, border `white/10`, body text `ivory`. The theme toggle and saved preference are
  preserved.
- Dialogs are native `<dialog>` with a labelled title, focus trap and Escape handling; reduced motion
  is respected globally.
- Every user-facing string lives in `client/src/i18n/locales/en.json`.

## Theme default

Light is the default on a first visit, whatever the operating system prefers. The boot script in
`client/index.html` and `ThemeContext.getInitialTheme()` both resolve the versioned
`incredible-india-theme-v2` value only: `light` unless the visitor explicitly saves `dark` with the
current toggle. The previous unversioned key is ignored because earlier releases could save the OS
dark preference as if it were the visitor's choice. The current toggle stores future explicit
choices under the versioned key.

`vite.config.js` sets `skipWaiting`, `clientsClaim` and `cleanupOutdatedCaches` on the Workbox
service worker so a deploy cannot serve a stale stylesheet. The PWA theme and background colours
are white; the HTML `theme-color` is white.

## Surface rhythm (light)

- Page background: pure white. Alternate sections use warm ivory or soft stone.
- Cards are white with a thin stone border and `shadow-sm`; nav/footer, the cinematic hero overlay
  and a few small accented cards use charcoal.
- Large content sections are not dark. The cinematic video hero keeps its video/poster/fallback and
  its dark overlay is for text readability; the photo CTA overlay is likewise for readability.
- Navbar and footer share the charcoal surface, gold compass mark and ivory links.
- Chips use white with charcoal text in light mode and raised charcoal with ivory text in dark mode.
- No glassmorphism on surfaces. Cards are visible on first paint.

Measured home-page light-mode surface distribution (content sections, with the cinematic video hero
and the small charcoal nav/footer excluded): **white 71.8%, ivory 18.3%, photo/other surfaces
9.9%, charcoal 0% of content-section area**. White and ivory dominate.

## Buttons

| Class | Look | Use |
| --- | --- | --- |
| `.btn-primary` | charcoal fill, ivory text (ivory fill, charcoal text in dark) | the normal primary action |
| `.btn-secondary` | charcoal outline, transparent | the second action on a light surface |
| `.btn-accent` | gold fill, charcoal text | the single champagne CTA per view |
| `.btn-on-dark` | ivory outline on charcoal/photo | any secondary action on a dark surface |
| `.btn-ghost` | text only | quiet inline actions |

Charcoal fills never sit on charcoal bands; use `.btn-accent` or `.btn-on-dark` there.

## Community components

The community uses the same tokens as the rest of the product: white page, white cards with stone
borders, charcoal text, sage board chips and one gold CTA per view.

| Component | Visual rules |
| --- | --- |
| Feed layout | Max-width three-column grid on desktop (`16rem` boards / fluid feed / `20rem` panel). The board list and panel are sticky below the navbar. Tablet drops the right panel; mobile stacks to one column. |
| Board sidebar | White card, search field, uppercase section labels, active board as a charcoal pill, post counts in muted charcoal. |
| Sort bar | Stone/ivory segmented control; active tab is a white raised chip (charcoal chip in dark mode). Filters are compact selects. The bar sticks under the navbar on mobile. |
| Post card | White card, `rounded-card`, stone border. Vote column is separate; board chip is sage; Official uses gold, Demo uses an outlined sage badge. Title in display type, body in charcoal, images in a rounded grid. Footer actions are ghost buttons. |
| Vote button | 40 px minimum target, up-arrow only, `aria-pressed`, gold when voted, score announced through a polite live region. No downvote. |
| Comment tree | Indent guides use a 2 px stone border; each level adds one guide and caps at three. Collapse, reply, edit and delete are quiet text buttons. |
| Composer | White card, type tabs, board/title/body fields, a dashed drop zone, thumbnails and required alt text per image. The single gold action is Publish/Save. |
| Board panel | White card with display-serif board name, description, rules list, follower count and a gold Create post button. |
| Badges | Official: gold-100/gold-800 (dark: gold-500/15 + gold-200). Demo: outlined sage with charcoal text. Language/destination: stone or white with charcoal text at 10 px uppercase. Badges never carry meaning by colour alone. |
| Empty/error/loading | `EmptyState`/`ErrorState` inside the feed column; skeletons mirror the card footprint. |
| Drawer and dialogs | Charcoal-tinted overlay, white surface, focus trapped, Escape closes, labelled close button. The mobile board drawer uses logical properties and mirrors in RTL. |

## Contrast notes (WCAG AA, measured)

| Pair | Ratio | Allowed |
| --- | --- | --- |
| ivory on charcoal-950 | 11.29:1 | any text |
| charcoal-950 on white | 12.63:1 | any text |
| charcoal-950 on ivory | 11.29:1 | any text |
| charcoal-800/80 on white | 6.24:1 | small text |
| charcoal-800/80 on ivory | 5.83:1 | small text |
| gold-300 on charcoal-950 | 7.41:1 | any text |
| gold-500 fill with charcoal-950 text | 4.69:1 | normal button text |
| sage-700 on white | 6.20:1 | any text (dark sage shade only) |
| sage-500 on white | 3.30:1 | icons/large text only; never small copy |
| danger-700 on danger-50 | 5.91:1 | any text |
| warning-900 on warning-50 | 8.75:1 | any text |
| success-700 on success-50 | 4.79:1 | any text |

`gold-500` on white is **2.69:1** and is therefore never used as text there. `sage-500` on ivory is
**2.95:1** and is limited to icons, borders and large display numerals.

Browser audits of home (light and dark), destination detail, admin and login returned **0 failing
text/background pairs** outside photo-overlay surfaces. Photo overlays use a minimum 70–90% charcoal
gradient so white and ivory copy remains readable; image sections cannot be measured from computed
background colours.

## Scroll-title animation

One shared implementation: `client/src/components/common/ScrollTitle.jsx`. It is applied to public
page `h1` and section `h2` titles only (not table headers, dashboard/admin/provider widget titles,
repeated card titles or buttons).

| Property | Value |
| --- | --- |
| Word mask | Each word in an inline clipping wrapper with top/bottom padding for descenders and matras |
| Stagger | 46 ms per word |
| Duration | 0.95 s per word |
| Easing | `cubic-bezier(0.22, 1, 0.36, 1)` |
| Trigger | Once, at ~30% visibility; never replays |
| General reveal | Whole heading fades and rises ~16 px over 0.7 s |
| Reduced motion | Plain, fully visible heading with no animation |
| Accessibility | `aria-label` carries the full title; animated spans are `aria-hidden`; heading level is preserved |
| Fallback | Non-string children or scripts without spaces render as one block reveal rather than word splitting |
| Line breaks | Normal spaces are preserved; `whitespace-pre-line` headings keep their line breaks |

Verified runtime values: delays `0, 46, 92, 138, 184, 230 ms`, each word `950 ms`. With Chrome
`--force-prefers-reduced-motion`, the heading renders plain with no `data-scroll-title` spans. Hindi,
Bengali, Tamil, Telugu and Urdu were checked for clipping; Urdu renders correctly in RTL.

## Illustration palette (intentional exception)

`client/src/components/visuals/Scene.jsx` contains a hand-authored travel-poster palette (deep
greens, lake blues, fort browns) for the illustrated destination fallback. These are artwork, not UI
tokens, and are intentionally outside the token set. The scene gradient palette in
`client/src/utils/scenes.js` now uses the quiet-luxury charcoal/gold/sage family, while the detailed
Scene illustration strokes remain artwork and were not flattened.
