# Incredible India — Upgrade Completion Checklist

Last audited: 2026-12-07
Repository: `C:\Users\shiva\Desktop\GP\Incredible India`

This is the working checklist for the full project-upgrade brief. Status is based on
inspecting the actual code and routes, not on UI presence alone.

**Status key**

- ✅ Complete — implemented end-to-end and verified.
- 🟡 Partial — some real functionality exists, but requirements are missing or unverified.
- ⛔ Missing — no real implementation.
- ➖ Not applicable yet — depends on a feature that does not exist.

---

## Step 0 verification (2026-12-06)

Verified with code inspection plus a real Chromium browser (Playwright driving the
installed Chrome) at **375×812, 768×1024 and 1440×900**. Every listed page was
loaded, measured for horizontal overflow and screenshotted; public gallery,
Explore filter, voice and navigation behaviour was exercised. No page produced a
console error or horizontal overflow at any of the three widths.

| # | Requirement | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Language-aware voice input | **PARTIAL** | `client/src/hooks/useVoiceInput.js` sets `recognition.lang`; `Planner.jsx` maps the selected UI locale (`VOICE_LOCALES`) and only renders the mic when `SpeechRecognition` exists. Browser check: `SpeechRecognition` present, mic button labelled “Search by voice”. Not complete: mapping covers only the current 15 locales, and there is no per-language voice-availability check or mic on other search surfaces. Real microphone input was not available in the headless test. |
| 2 | Accessibility: font size, contrast, keyboard, focus, labels, dialogs | **PARTIAL** | Global `:focus-visible` ring in `index.css`; gallery `<dialog>` opens, traps focus, closes with Escape and returns focus (browser-verified). Home scan found 0 images without `alt`, 0 unlabeled buttons and 0 unlabeled inputs. **Missing:** font-size control and high-contrast mode (no DOM controls found). Full keyboard traversal audit still outstanding. |
| 3 | Mobile destination-detail hero fix | **DONE** | `DetailHero.jsx` uses `min-h-[22rem] sm:min-h-[30rem] lg:min-h-[34rem]` with `pt-24`; browser screenshots at 375 and 768 show the title, badges, rating and gallery button fully visible with no overflow or navbar collision. |
| 4 | Redesign status of provider, admin, auth, about, contact, business, hotel, experience, guides, dashboard | **DONE** | Real screenshots at 375/768/1440 for `/provider`, `/provider/new`, `/provider/inquiries`, `/provider/analytics`, `/admin`, `/admin/users`, `/admin/businesses`, `/login`, `/register`, `/about`, `/contact`, `/businesses`, `/hotels/:id`, `/experience/:id`, `/guides`, `/dashboard`. All use the shared navy/porcelain/brass tokens, Cormorant/Manrope type, cards, responsive grids and empty states. |
| 5 | External booking links with “you are leaving Incredible India” notice | **DONE** | **Finished in Phase A:** `utils/externalBookingLinks.js` (IRCTC, MakeMyTrip flights and holidays, Booking.com) rendered by `ExternalBookingLinks.jsx` with a visible leaving notice and `rel="noopener noreferrer"`. Browser-verified: 4 links + notice on a destination page. |
| 6 | Destination Leaflet map and photo gallery with lightbox | **DONE** | Gallery: `PhotoGallery.jsx` opens a native dialog, arrow-key navigation works, focus returns on close. **Phase A:** `leaflet` added, `DestinationMap.jsx` renders OpenStreetMap tiles with a CSS marker; `.leaflet-container` now present on destination pages (browser-verified). |
| 7 | Explore filters: state + category + season together | **DONE** | `Explore.jsx` keeps all filters in URL params. Browser test selected `state=Rajasthan`, `category=History`, `season=winter`; URL became `/explore?state=Rajasthan&category=History&season=winter` and 2 matching destination cards rendered. |
| 8 | Wishlist/saved-item bonus and “Why we suggest this” reasons | **DONE** | `recommendationService.js` generates real interest/budget/season/hidden-gem reasons and now adds a saved-item reason; `/api/ai/recommend` returns them. **Phase A:** `Dashboard.jsx` passes the first reason to `DestinationCard`, which renders “Why we suggest this: …”. Browser-verified. |
| 9 | Image/video optimisation, lazy loading, code-splitting, PWA/offline | **PARTIAL** | `App.jsx` lazy-loads every route; `vite.config.js` splits vendor chunks and configures `vite-plugin-pwa` with app-shell precache plus API/photo runtime caching. `Scene.jsx`, `PhotoGallery.jsx` and attraction images lazy-load; hero poster is eager with `fetchPriority="high"`. **Missing:** no responsive `srcset`/intrinsic dimensions for all photos, no image compression pipeline, and offline support is limited to previously visited data. |
| 10 | Hero fallback and poster on slow/mobile connections | **DONE** | `CinematicHero.jsx` uses a mobile/desktop WebP poster, `preload="metadata"`, mobile MP4 vs desktop WebM, a desktop MP4 fallback source, `onError` → poster-only state, reduced-motion opt-in and an explicit “video unavailable” status. |

---

## Phase B — admin completion (finished 2026-12-06)

Backend (all behind `protect` + `authorize('admin')`, 11 new tests in `server/test/admin.test.js`):

| Area | Endpoint(s) | Behaviour |
| --- | --- | --- |
| Overview | `GET /api/admin/stats` | Users, bookings, paid-revenue sum, average rating from rated destinations, open feedback, bookings per month, most-saved destinations, review sentiment, users by preferred language, 6-month user growth. Real data only; empty sets return empty arrays. |
| Destinations | `GET/POST/PUT/DELETE /api/admin/destinations`, `PUT …/:id/published` | Create, edit, publish/unpublish, delete. Unique slugs (`-2`, `-3` …). Delete refuses when a package uses the destination. Unpublished pages return 404 publicly. |
| Packages | `GET/POST/PUT/DELETE /api/admin/packages`, `PUT …/:id/active` | Full CRUD, publish/unpublish, unique slugs. Delete refuses when the package has bookings. |
| Bookings | `GET /api/admin/bookings`, `PATCH …/:id/status`, `GET …/export` | Status/type/search/pagination, status changes append to `statusHistory`, UTF-8 BOM CSV export that honours the active filters. |
| Users | `GET /api/admin/users`, `PUT …/:id/role`, `PUT …/:id/blocked` | Search/role/pagination, role changes, block/unblock (self-change refused). Blocked accounts get 403 on every authenticated route. |
| Businesses | `GET /api/admin/businesses`, `PUT …/:id/status` | Search/status/pagination and approve/suspend. |
| Reviews | `GET /api/admin/reviews`, `PUT …/:id/hidden`, `DELETE …/:id` | Sentiment/item/hidden/search filters, hide/unhide, delete. Hidden reviews leave public lists, rating recomputes and item summaries. |
| Activity log | `GET /api/admin/activity` | Append-only log of every admin mutation (`AdminActivity`), filterable by target/search with pagination. No update/delete route. |
| Feedback | existing `GET/PUT /api/admin/feedback` | Kept. |

New schema fields: `User.blocked`, `Destination.published`, `Review.hidden`; new model `AdminActivity`.

Frontend: `/admin` (5 KPI cards + bookings bar chart, user-growth line, sentiment chart, language chart, most-saved list),
`/admin/destinations`, `/admin/packages`, `/admin/bookings`, `/admin/reviews`, `/admin/activity` (all new), `/admin/users`
(search, role change, block/unblock), `/admin/businesses` (search, status filter, pagination), all with loading/empty/error
states, confirm dialogs, toasts and the 9-item admin nav. All strings in `en.json` (`admin.*`, 158 keys in that section).

Verified: server `npm test` **35/35** (24 existing + 11 new); `npm run build` and `npm run lint` (0 errors, 39 warnings —
the 6 new ones are the same `set-state-in-effect` compiler note the existing data pages already carry). In Chromium at
**375/768/1440** over all 8 admin pages: **24 loads, 0 horizontal overflow, 0 console errors**. One real destination was
created through the UI, found in MongoDB, its `destination.create` activity entry found, then deleted through the UI and gone
from both the list and the database. Pagination (Page 1→2), search, sentiment filter, business status filter, block confirm
dialog (open + cancel), and the CSV download (`bookings.csv`, BOM header, 2 real rows) were exercised for real. The KPI cards
and four charts rendered real seeded numbers.

---

## Phase C — traveller planning tools (finished 2026-12-06)

| Area | Endpoint(s) | Behaviour |
| --- | --- | --- |
| Budget splitter | `GET /api/trips/:id/budget`, `PUT …/participants`, `POST …/expenses`, `DELETE …/expenses/:expenseId` | 1–20 named participants (unique, 60 chars); expenses 0–1e7 with a payer and per-expense split set (empty = everyone); id reuse keeps surviving people's expenses; removing a person drops their expenses; balances and ≤ n−1 greedy transfers, rounded to paisa. |
| Packing checklist | `PUT /api/trips/:id/packing` | Up to 100 items, trimmed, de-duplicated and checked state kept; suggestions are a general list, not a safety guarantee (stated in the UI). |
| Itinerary order | `PUT /api/trips/:id/itinerary/order` | `order` must be a permutation of the current day numbers; days are reordered and renumbered 1..n, stored in array order so a refresh keeps it; also read by the public share page. |

All routes are owner-only (`403` for other signed-in users) and covered by 7 new tests in `server/test/tripTools.test.js`
(permissions, participant validation, split maths and transfers, expense validation/deletion, participant removal,
packing validation/persistence, reorder validation/renumbering/persistence and the shared payload).

UI: new `BudgetSplitter` and `PackingChecklist` cards and an editable `ItineraryTimeline` on `/trip/:id`, with a native
confirm-free optimistic save that rolls back on failure, toasts, loading/error states and 44 `tripTools.*` strings.

Verified: server `npm test` **42/42** (35 previous + 7 new); `npm run build` and `npm run lint` (0 errors, 42 warnings —
the new ones are the same `set-state-in-effect` compiler note). In Chromium at **375/768/1440** the trip page had
**0 horizontal overflow, 0 console errors** and rendered both cards at every width. Real flows: added Asha and Ravi,
logged Hotel ₹3,000, saw “Asha is owed ₹1,500 / Ravi owes ₹1,500 / Ravi → Asha ₹1,500”; added the suggested packing
list and checked one item (progress “1 of 10 packed”) with 1 checked item in MongoDB; reordered with the keyboard buttons
and by a real HTML5 drag, and the new order survived a reload and matched the stored itinerary. Test trips were deleted
from the dev database afterwards.

Limits: drag was verified in desktop Chromium; touch users rely on the move buttons (an accessible alternative that the
component documents). Budget totals are not a payment ledger and nothing is transferred — the screen only suggests who
should pay whom.

---

## Phase A2 — design consistency (finished 2026-12-06)

Visual-only pass; no page structure or behaviour was changed.

| Task | Result |
| --- | --- |
| Legacy tokens removed | `brand-*`, `saffron-*`, `jade-*`, `stone-*` are gone from the Tailwind config and from all 30 files that used them. |
| Token replacements | **311** class replacements across 30 files: 286 colour classes (`brand→navy` 83, `saffron→brass` 59, `jade→sage` 21, `stone→porcelain/mist` 41, `red→danger` 78, `amber→warning` 4), 6 radius, 19 shadow. 0 leftovers. |
| Status tokens | `danger` and `warning` palettes added; no raw `red-*`/`amber-*` classes remain. |
| Single radius scale | `rounded-card` (1.5rem) and `rounded-control` (0.875rem) only; `rounded-full` for avatars, icon buttons and pills. |
| Single shadow scale | `shadow-sm` (rest), `shadow-raise` (hover), `shadow-glass` (dialogs/panels) plus dark variants; no `shadow-md/lg/xl/2xl` left. |
| Fonts | Cormorant Garamond headings, Manrope body/UI across all pages; Noto fallbacks retained; loaded with `display=swap`. |
| JS-only colour values | 5 UI hexes replaced with `client/src/utils/palette.js` (Razorpay theme ×2, Leaflet marker ×2, scene sun glow). The remaining illustration palette in `Scene.jsx` is intentional artwork, documented. |
| Hyphen repair | The first automated pass dropped the separator (`bg-navy800`), which Tailwind ignores, so it was caught and repaired: **245 classes across 27 files** restored to `family-shade`. Final check: 0 single-word token classes left. |
| Contrast fixes | **179** muted-text/icon classes raised to AA across two passes (`navy-800` → `/70`, `navy-900/950` → `/65`, `porcelain` → `/50`, `brass-500/600` → `700`, `danger-500/600` → `700`, empty stars `/20–25` → `/55`). Final audit: **0 failing** of 53 colour tokens used; the only exceptions are the documented inverted navy-on-porcelain/brass badges in dark mode. |
| Responsive check | 9 pages × 375/768/1440: **0 horizontal overflow, 0 console errors** after the change (and before it). |
| Before/after screenshots | 27 pairs compared pixel by pixel: no size/structure change, **0.09–1.27%** changed pixels (mean **0.33%**), 22 pairs over 99.5% identical. Re-run after the hyphen repair; the earlier 89–92% home diff came from the dropped classes, not the video. |
| Documentation | `docs/DESIGN_SYSTEM.md` added: palette, status tokens, fonts, radii, shadows, usage rules and contrast notes. |

Checked with `npm run build` and `npm run lint` (0 errors, 33 pre-existing warnings). One dev-server restart was
needed because the long-running Vite process still had the previous Tailwind config cached; that was not a code fault.
The migration initially dropped the hyphen in 245 class names (`bg-navy800`), which Tailwind ignores; that was repaired
and re-verified, and the screenshots and pixel diff were re-captured afterwards. The rendered look was verified through
the screenshots' DOM metrics and pixel diff, not by eye.

---

## Phase A — packages, bookings, guide requests, admin feedback (finished 2026-12-06)

| Requirement | Status | Evidence |
| --- | --- | --- |
| Packages list with destination, price band, duration and sort | ✅ | `GET /api/packages`, `Packages.jsx` (URL-synced filters, active-filter chips, empty/error/skeleton). Browser: 8 sample cards at 375/1440 with no overflow. |
| Package detail with real itinerary | ✅ | `/packages/:slug`, `PackageDetails.jsx`, `PackageCard.jsx`; sample packages are labelled “Sample”. |
| Package booking with server-computed amount | ✅ | `Booking` model, `bookingController`; POST body prices/status are ignored. Browser + test: 2 travellers × ₹18,000 = ₹36,000, status `pending`. |
| Pending payment with no keys, “payment not configured” | ✅ | `isPaymentConfigured()` → `payment.status = not_configured`; UI says exactly which env vars to add. Browser: Pay now click shows the message and the booking stays pending (the 501 is the expected not-configured response). |
| Booking confirmed only after server-verified signature | ✅ | `verifyBookingPayment` checks HMAC and matching order id; invalid signature leaves the booking pending (`bookings.test.js`, browser). |
| Guide request (request-only, ₹0 fee) | ✅ | `requested → accepted → declined/completed`, provider-owned transitions; browser: request created, provider accepted, then completed. |
| Provider accept/decline + availability calendar | ✅ | `ProviderBookings.jsx`, `availabilityController`; accepting marks that date unavailable (verified via API + UI). Calendar: 20–21 real days rendered. |
| My Bookings page | ✅ | `MyBookings.jsx`, `GET /api/bookings/mine`; browser shows the pending booking, cancel flow and payment state. |
| Admin feedback inbox | ✅ | `AdminFeedback.jsx`, `GET /api/admin/feedback`; browser: inbox lists the submitted feedback, search/status filters, pagination, mark resolved. |
| Destination Leaflet map (no paid key) | ✅ | `DestinationMap.jsx` (Leaflet + OpenStreetMap tiles, CSS divIcon). Browser: `.leaflet-container` renders on `/destination/amritsar`. |
| External booking links + “you are leaving” notice | ✅ | `externalBookingLinks.js` (IRCTC, MakeMyTrip flights/holidays, Booking.com), `ExternalBookingLinks.jsx` with the notice and `rel="noopener noreferrer"`. Browser: 4 links + notice. |
| Saved-item bonus in recommendations | ✅ | `recommendationService` reads the traveller's saved destinations; browser: dashboard shows a “Why we suggest this” reason. |
| Review sentiment (keyword-based) | ✅ | `sentimentService`, review create/update recalculates it; browser: “Positive” badge with the keyword-based explanation in its title/aria-label. |
| Admin sentiment filter / review moderation screen | ⛔ | Still missing (Phase B). The badge itself is done. |

Verification for this phase: server `npm test` **24/24**, client `npm run lint` **0 errors** (33 pre-existing
React-compiler warnings), `npm run build` **passes**, and a Playwright script drove real Chromium at
**375×812, 768×1024 and 1440×900**. 32 automated checks covered the flows above; the one shown as failed
(“sentiment badge”) was an assertion bug in that script — the badge text is “Positive” and the
keyword-based wording lives in its `title`/`aria-label`, which a DOM probe confirmed. The only console
error was the expected 501 from the not-configured payment click. Verification records it created were
deleted afterwards.

## 0. Completed foundation (do not redo)

| Item | Status | Evidence |
| --- | --- | --- |
| Phase 1 premium design foundation | ✅ | commit `9d6a3b4`; tokens in `client/src/index.css`, `tailwind.config.js` |
| Phase 2 cinematic licensed video hero | ✅ | commit `828b317`; `client/src/components/home/CinematicHero.jsx`, `client/public/videos/hero/ATTRIBUTION.md` |
| Phase 2 catalogue/account visual redesign | ✅ | commit `9a9a341`; shared tokens/components across Explore, detail, cards, dashboard |
| Homepage / primary navigation redesign | ✅ | `client/src/pages/Home.jsx`, `client/src/components/layout/Navbar.jsx` |

---

## 1. Website redesign

| Requirement | Status | Notes |
| --- | --- | --- |
| Consistent identity (navy, porcelain, mist, brass, sage, slate) | ✅ | Tailwind palette + CSS variables |
| Cormorant Garamond headings, Manrope body | ✅ | `index.css` / Tailwind font families |
| Traveller pages redesigned | ✅ | Home, Explore, Planner, My Trips, Trip Details, Saved, Profile, Dashboard |
| Destination / hotel / experience pages redesigned | ✅ | `DestinationDetails`, `HotelDetails`, `ExperienceDetails`, catalogues |
| Business / provider pages redesigned | 🟡 | Provider pages use tokens but have had less visual QA |
| Admin pages redesigned | 🟡 | Tokens applied; only 3 admin screens exist |
| Auth + informational pages redesigned | ✅ | Auth layout, About, Contact, Safety, Sustainability, 404 |
| Mobile destination-detail hero issue | 🟡 | `DetailHero` is responsive (`min-h` + `pt-24`); needs device QA |
| Responsive desktop/tablet/mobile | 🟡 | Build passes; only desktop viewport was browser-verified in this pass |
| Cinematic hero preserved | ✅ | Untouched |

---

## 2. Travel features

| Requirement | Status | Notes |
| --- | --- | --- |
| Interactive India map, clickable states | 🟡 | `IndiaStateMap.jsx` uses SVG paths from `indiaStates.js`; selection filters real destinations. Boundary accuracy and full state coverage not independently verified. |
| State-wise destination exploration | ✅ | Explore page state filter + map → API query |
| No paid map API key | ✅ | SVG map + OpenStreetMap services |
| Festival/events calendar | ✅ | `FestivalCalendar.jsx`, `Event` model, state/month filters, confirmed vs estimated, source URLs |
| Annual festival date maintenance process | 🟡 | Seed data covers 2026–27 with sources; `npm run seed` now seeds events too. No admin editor or scheduled re-verification job. |
| Map of nearby hospitals/police/ATMs | ⛔ | No OSM safety-services query, map, or directions |
| State-specific emergency contacts | ⛔ | Only national numbers + generic checklist (`Safety.jsx`) |
| National vs state emergency numbers clearly separated | 🟡 | National numbers separated; no state data exists |
| Group budget splitter | ✅ | **Phase C:** trip participants, expenses with a payer and equal split, per-person balances and greedy settlement transfers (`GET /api/trips/:id/budget`, `PUT …/participants`, `POST/DELETE …/expenses`). Browser-verified ₹1,500 owed → suggested transfer. |
| Packing checklist per trip | ✅ | **Phase C:** saved per-trip list with suggestions, check/uncheck, add/remove and progress; persists through `PUT /api/trips/:id/packing`. Browser-verified 1 of 10 packed after reload. |
| Drag-and-drop itinerary reordering | ✅ | **Phase C:** native HTML5 drag on desktop plus labelled move up/down buttons for keyboard/touch; saves through `PUT /api/trips/:id/itinerary/order`. |
| Itinerary order survives refresh | ✅ | **Phase C:** verified by dragging day 1 onto day 3 (`Alpha → Bravo, Charlie, Alpha`), reloading, and reading the same order from MongoDB. |

---

## 3. Languages and voice

| Requirement | Status | Notes |
| --- | --- | --- |
| 23 languages (English + 22 Indian) | ⛔ | 15 present: `en, hi, mr, bn, ta, te, gu, ur, kn, or, ml, pa, as, mai, kok`. Missing `ne, sa, sd, ks, doi, brx, mni, sat`. |
| Real interface translation, not just selector | 🟡 | Locale bundles exist; coverage varies by page and new strings fall back to English |
| Correct scripts/fonts | 🟡 | Noto font fallbacks for Bengali/Devanagari/Urdu only |
| RTL for Sindhi and Kashmiri | ⛔ | Only Urdu sets `dir="rtl"` |
| Meitei Mayek / Ol Chiki fonts | ⛔ | No Noto Meitei Mayek / Noto Sans Ol Chiki |
| Language-aware voice input | 🟡 | `useVoiceInput` picks locale; limited to browser support |
| Multilingual TTS with play/pause/resume/stop | 🟡 | `useReadAloud` + `ReadAloud`; voice availability handled, but not all 23 languages |
| Honest fallback when a voice is missing | ✅ | Browser voice matching + unsupported-state messaging |
| Organised translations | ✅ | `client/src/i18n/locales/*.json` |

---

## 4. Community and marketplace

| Requirement | Status | Notes |
| --- | --- | --- |
| Traveller stories + photo uploads | ⛔ | No model, upload endpoint, storage, or UI |
| Image validation/size limits/secure storage | ⛔ | No upload pipeline |
| Admin moderation before publication | ⛔ | No story moderation |
| Real local-guide booking workflow | ✅ | **Phase A:** `Booking` model with `statusHistory`, request-only workflow `requested → accepted/declined → completed/cancelled`, provider-owned transitions, traveller cancel. |
| Availability calendars | ✅ | **Phase A:** `GuideAvailability` (unique per guide+date), public `GET /api/businesses/:id/availability`, owner-only `PUT`, accept reserves the date. |
| Secure payment verification | ✅ | **Phase A:** payments are tied to a booking; order amount comes from the booking, the signature is verified before `pending → confirmed`, a failed signature leaves it pending. |
| No fake booking confirmation | ✅ | UI does not claim a confirmed booking; falls back to WhatsApp inquiry |
| Tour packages + management | 🟡 | **Phase A:** `Package` model, `GET /api/packages` (filters/sort/pagination), `GET /api/packages/:idOrSlug`, `Packages.jsx`, `PackageDetails.jsx`, 8 clearly-labelled sample packages. Admin package management is still missing (Phase B). |
| My Bookings page | ✅ | **Phase A:** `/my-bookings` lists package bookings and guide requests with status, amount and payment/cancel actions. |
| Genuine external hotel/tour links | ✅ | **Phase A:** IRCTC, MakeMyTrip flights/holidays and Booking.com kept in one auditable constants file. |
| Clear “leaving Incredible India” notice | ✅ | **Phase A:** the notice is shown above the external links; every link opens in a new tab with `rel="noopener noreferrer"`. |
| Weather forecast + charts | 🟡 | Open-Meteo current + 3-day data; no charts, daily data unused |
| Monthly crowd indicators | ⛔ | `popularity` is static catalogue data, not a crowd calendar |
| Graceful API failure | ✅ | Live panel falls back to seasonal guidance |
| Shareable trip links | ✅ | **Implemented in this pass** |
| QR code generation + download | ✅ | **Implemented in this pass** |
| Owner-controlled sharing/privacy | ✅ | `link` vs `private`, revocable, regenerable |
| Private trips inaccessible without authorisation | ✅ | 404 for anonymous; owner/admin only |

### Trip sharing API (new)

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/trips/:id/share` | Owner | Current share state |
| `PUT` | `/api/trips/:id/share` | Owner | Enable/disable, set visibility, optionally regenerate |
| `POST` | `/api/trips/:id/share/regenerate` | Owner | Rotate token, revoking old link/QR |
| `GET` | `/api/shared/trips/:token` | Public / optional auth | Read-only trip for the share page |
| `GET` | `/api/shared/trips/:token/qr.png` | Public / optional auth | PNG QR encoding the share URL |

Privacy model:

- `shareVisibility = "link"` → anyone with the token can read the itinerary.
- `shareVisibility = "private"` → anonymous visitors get `404`; owner and admins can view.
- Disabling or regenerating invalidates the previous token and QR immediately.
- Public payload contains only itinerary fields; no user id, email or share token.

---

## 5. Recommendations, destinations, reviews

| Requirement | Status | Notes |
| --- | --- | --- |
| Preserve recommendation logic | ✅ | `recommendationService.js` deterministic scoring |
| Interest/budget/season/sustainability scoring | ✅ | Implemented and reasoned |
| Wishlist/saved-item bonus | ✅ | **Phase A:** saved destinations are read by the recommender and produce their own reason. |
| Genuine recommendation explanations | ✅ | Reasons generated from actual matched fields |
| Interactive destination map | 🟡 | OSM nearby places list + external Maps link; no embedded destination map |
| Destination photo gallery + lightbox | ✅ | `PhotoGallery.jsx` with keyboard navigation |
| Real coordinates/photos correctly associated | 🟡 | Coordinates used for live data; association not fully audited |
| Explore filters by state/category/season | ✅ | Plus search, hidden gems, trending |
| Keyword sentiment classification | 🟡 | **Phase A:** `sentimentService` stores `sentiment`/`sentimentMethod` and the UI shows a badge. Missing: the admin sentiment filter (Phase B). |
| Star ratings + reviews | ✅ | Real review CRUD, rating recalculation |
| Review moderation UI | ⛔ | Admin can delete via API, but no admin review screen |

---

## 6. Admin dashboard

| Requirement | Status | Notes |
| --- | --- | --- |
| Destination CRUD/publish/remove | ⛔ | No admin destination routes or UI |
| Tour package management | ⛔ | No package model |
| User management | 🟡 | List only; no role/status actions |
| Business/provider management | 🟡 | List + approve/suspend only |
| Review moderation | ⛔ | No admin UI |
| Feedback inbox | ✅ | **Phase A:** `/admin/feedback` inbox with status tabs, search, pagination and resolve actions. |
| Booking management | ⛔ | No bookings |
| Story moderation | ⛔ | No stories |
| Charts/statistics | 🟡 | Real counts + user growth + top destinations; no fabricated metrics |
| Admin activity log | ⛔ | No audit model/trail |
| Role-based access control | ✅ | `protect` + `authorize('admin')` on all `/api/admin` routes |
| Search/filters/pagination | 🟡 | Feedback has search/pagination; users/businesses do not |

---

## 7. Feedback system

| Requirement | Status | Notes |
| --- | --- | --- |
| Real Feedback model | ✅ | `server/models/Feedback.js` |
| Backend submit + retrieve APIs | ✅ | `POST /api/feedback`, admin list/update |
| MongoDB persistence | ✅ | Verified in code/tests |
| Validation/sanitisation | ✅ | Schema lengths + enum + trimmed strings |
| Admin inbox UI | ⛔ | API only; no page |
| Status tracking/resolution | ✅ | `new → read → resolved` + admin note |
| Meaningful success/error messages | ✅ | Contact page handles both |

---

## 8. Accessibility and UX

| Requirement | Status | Notes |
| --- | --- | --- |
| Adjustable font sizes | ✅ | Three persisted steps (default / large / largest) in the header Accessibility menu; applied pre-paint, scales every rem size |
| High-contrast mode | ✅ | Persisted contrast switch: white page, solid text, 2px card/input edges, underlined content links, works in light and dark |
| Keyboard navigation | 🟡 | Map, gallery, dialogs support it; full audit not done |
| Visible focus indicators | ✅ | Global `:focus-visible` ring |
| Screen-reader labels | 🟡 | Many labels/aria present; not systematically audited |
| Reduced motion | ✅ | `prefers-reduced-motion` + `useReducedMotion` |
| Accessible dialogs/menus | ✅ | Native `<dialog>` with focus trap (gallery/share) |
| Responsive layouts | 🟡 | Responsive classes; only desktop browser-verified here |
| Loading/empty/error states | ✅ | Shared `Skeleton`, `EmptyState`, `ErrorState` |

---

## 9. Security and backend

| Requirement | Status | Notes |
| --- | --- | --- |
| Trip mass-assignment fixed | ✅ | **Fixed in this pass**: strict field whitelist on create/update |
| Business mass-assignment | ✅ | Create/update accept only content fields (`name, type, destination, destinationName, description, images, contact, languagesSpoken, guideFeeINR`); owner, status, verified, rating, reviewCount and analytics are server-controlled |
| JWT auth/authorisation | ✅ | Bearer + cookie, verification, role checks |
| RBAC | 🟡 | Admin/provider guards exist; provider ownership checks partial |
| Payment order/verification integrity | 🟡 | Amount read from DB, signature verified; no booking/payment state machine |
| Input validation/sanitisation | 🟡 | Mongoose validation + some manual checks; not centralised |
| File upload security | ➖ | No upload feature |
| Review ownership/existence validation | ✅ | Ownership enforced; create now validates the target id and requires the destination/hotel/experience/business to exist, plus a 1–5 rating |
| Booking ownership/access | ✅ | **Phase F:** read, status change and payment routes are limited to the traveller, the listing owner and admins; a provider cannot book their own listing; payment confirmation is package-only; booking payloads no longer carry the provider's account id. 7 tests in `server/test/bookingAccess.test.js`. |
| Protected admin APIs | ✅ | Router-level `protect + authorize('admin')` |
| Production error handling | 🟡 | Stack hidden in production; no structured error codes |
| Dependency vulnerabilities | 🟡 | **Phase F:** server 8 (1 critical) → 4 moderate; client 15 (1 critical) → 4 moderate. The remainder need an Express 5 major on the server and an upstream `vite-plugin-pwa`/`glob` release for Vite 8 on the client. |
| Never trust client prices/roles/status | 🟡 | Payments derive amount; trip sharing is server-controlled; other endpoints still need audit |

---

## 10. Engineering and deployment

| Requirement | Status | Notes |
| --- | --- | --- |
| OpenAPI/Swagger docs + UI | ✅ | **Phase G:** `server/docs/openapi.js` describes every served route (95 operations, tag groups, bearer auth, path parameters); Swagger UI at `/api/docs` and JSON at `/api/docs/openapi.json`; `server/test/openapi.test.js` fails when the router and the spec drift. |
| Backend tests | ✅ | **55 integration tests:** sharing/QR/privacy, admin console, trip tools, packages, bookings, payments, guide requests, availability, feedback validation, review sentiment and booking access rules |
| Frontend tests | ⛔ | No test runner configured |
| Auth/permission tests | 🟡 | Share tests cover 401/403 |
| Booking/payment workflow tests | ⛔ | No booking workflow |
| Itinerary persistence tests | ⛔ | Not implemented |
| Feedback submission tests | ⛔ | Not implemented |
| Travel tool tests | ⛔ | Not implemented |
| E2E major journeys | ⛔ | Browser-verified manually only |
| Dockerfiles + Compose | ⛔ | None |
| Env documentation | 🟡 | `.env.example` exists; `SHARE_BASE_URL` added |
| Avoid committing secrets | ✅ | `.env` ignored; no new secrets |
| Production build verified | ✅ | `npm run build` passes |
| Production deployment verified/live URL | ⛔ | No deployment performed |

---

## 11. Performance and PWA

| Requirement | Status | Notes |
| --- | --- | --- |
| Image optimization / lazy loading | 🟡 | Lazy images in cards/gallery; remote Wikimedia images not transformed |
| Video delivery/fallback | ✅ | Cinematic hero has responsive media and poster fallback |
| Route-level code splitting | ✅ | Every page lazy-loaded |
| Avoid unnecessary API requests | 🟡 | Some pages refetch on filter changes; no global cache |
| Offline behaviour | 🟡 | Workbox precache + NetworkFirst API cache (limited, intentional) |
| Slower mobile connections | 🟡 | Build is split; no measured mobile benchmark |
| Safe caching | 🟡 | API cache includes authenticated responses; review privacy impact |

---

## 12. Data quality

| Requirement | Status | Notes |
| --- | --- | --- |
| Real destination information | ✅ | Curated seed records in `server/data/destinations.js` |
| Credible festival sources | ✅ | Official tourism sources + `dateStatus` + `lastVerifiedAt` |
| Credible emergency contacts | 🟡 | National numbers only; state data missing |
| Photo licensing/attribution records | 🟡 | Hero video has attribution; most destination photos are remote Wikimedia URLs without per-file records |
| No fabricated statistics/reviews/testimonials | 🟡 | Most data is real/curated; homepage has illustrative traveller stories explicitly labelled as beta illustrations |
| Label estimates/AI recommendations | 🟡 | Live data and recommendations labelled; crowd data absent |
| Only claim tested features | ✅ | This checklist separates verified from untested |

---

## 13. This pass — implemented and verified

### Implemented

- Trip share state on the `Trip` model (`shareEnabled`, `shareVisibility`, `shareToken`, `shareUpdatedAt`).
- Owner-only share APIs: read, update, rotate token.
- Public read-only share page at `/shared/trip/:token`.
- Server-generated PNG QR code, unique per token, with 512px default and bounded `size`.
- Share dialog on Trip Details and My Trips with:
  - enable/disable sharing,
  - public-link vs private visibility,
  - copy link,
  - live QR preview,
  - PNG download,
  - link regeneration with confirmation.
- Privacy enforcement: anonymous users get `404` for private/revoked/disabled shares; owners/admins can preview private shares.
- Public payload minimisation (no email, user id, share token).
- Strict trip write whitelist (mass-assignment fix).
- `optionalProtect` middleware for public endpoints.
- `server/test/share.test.js` (10 integration tests).
- `SHARE_BASE_URL` documented in `server/.env.example`.
- `server.js` no longer listens when imported by tests.

### Verification results

| Check | Result |
| --- | --- |
| `npm test` (server) | 10/10 passing |
| `npm run lint` (client) | 0 errors, warnings only (existing patterns) |
| `npm run build` (client) | Passed |
| Browser: enable sharing | Passed; link + 512×512 QR generated |
| Browser: QR download | Passed; PNG downloaded (`incredible-india-udaipur-lakes-and-havelis-qr.png`) |
| QR decode (OpenCV) | Decoded to `http://localhost:5173/shared/trip/<token>` |
| Scan destination opens correct trip | Passed for two different tokens |
| Anonymous `link` access | 200 with correct trip |
| Anonymous `private` access | 404 |
| Non-owner `private` access | 404 (integration test) |
| Owner private preview | 200 |
| Non-owner share mutation | 403 (integration test) |
| Regenerate link | Old token 404, new token 200 |
| Disable sharing | Link and QR both 404 |
| Mass assignment attempt | Owner/share fields unchanged |
| Shared payload privacy | No user id, email, or token |
| Download matches QR endpoint | Both decoded to the same URL |

### Commits in this pass

- `3d8bd84` — `phase 2: complete state map, festival calendar and read-aloud surfaces` (committed the pre-existing, uncommitted phase 2 work so it is preserved)
- `feat(trips): add privacy-aware share links and downloadable QR codes` — sharing model, APIs, public page, dialog, QR, tests, docs (this commit)

---

## 14. Remaining work, in recommended order

1. **Accessibility audit** — font-size and high-contrast controls are done; a full keyboard/screen-reader audit remains.
2. **Remaining 8 languages** — `ne, sa, sd, ks, doi, brx, mni, sat`, with RTL for `sd`/`ks`, Noto Meiytei Mayek/Ol Chiki, and UI translation coverage.
3. **Admin booking management** — bookings, requests and calendars are done; an admin view with booking status changes and CSV export is still missing.
4. **Travel tools** — group budget splitter, packing checklist, drag-and-drop itinerary with persistence.
5. **Safety services** — OSM hospitals/police/ATMs + state-specific emergency contacts from authoritative sources.
6. **Reviews/admin** — sentiment badge and feedback inbox are done; admin review moderation (with a sentiment filter), destination/package management and an activity log remain.
7. **Security** — business mass-assignment and review item existence are fixed; booking ownership, dependency audit and upload security (when uploads exist) remain.
8. **Engineering** — OpenAPI/Swagger is done; frontend/E2E tests, Dockerfiles/Compose and deployment verification remain.
9. **Data quality** — per-photo licence/attribution records, annual festival update workflow, crowd estimates labelled as estimates.
10. **Performance/PWA** — measure mobile Core Web Vitals, refine API caching for authenticated data.

> Anything marked ⛔ or 🟡 above is **not** claimed as complete. The QR/trip-sharing requirement added at the end of the brief is complete and verified.

---

## 15. Design pass — agreed palette and light default

Replaced the mechanical A2 token rename with the agreed design (Modern Indian Luxury +
Cool Contemporary Travel). Colours, fonts, surfaces and motion only — no feature, route, API or
page-structure changes.

### What changed

| Area | Change |
| --- | --- |
| Default theme | Light on a first visit, whatever the OS prefers. `index.html` boot script + `ThemeContext` resolve only the saved `incredible-india-theme`; dark stays an explicit choice. `theme-color` is porcelain. |
| Service worker | Explicit `skipWaiting`, `clientsClaim`, `cleanupOutdatedCaches` so a deploy cannot serve stale CSS. |
| Buttons | `.btn-primary` navy fill / porcelain text, `.btn-secondary` navy outline, `.btn-accent` brass fill for the single accent CTA, `.btn-on-dark` outline for dark bands. |
| Surfaces | `.card` is white with a thin mist border and no hover lift; `.glass` is a solid porcelain surface (no backdrop blur); inputs use mist borders and navy focus. |
| Brass text | Eyebrows are navy on light (`brass-300` only on navy). Brass remains a fill, rule, icon, badge or star numeral. |
| Navigation/footer | Footer is the midnight navy band with porcelain text and brass rules; dashboard, provider and admin sidebars are navy panels. |
| Catalogue pages | `CatalogueIntro` and the Explore and Planner headers are porcelain with a brass rule instead of tall navy blocks. |
| Motion | Removed scroll-triggered entrance opacity from Home sections and all card components, so content is visible on first paint. |
| Auth | The auth aside is a cool-mist panel with navy type instead of a second full-height navy block. |

### Measured colour distribution (light, full-page pixel sampling)

| Page | Light | Navy | Sage/slate | Brass |
| --- | --- | --- | --- | --- |
| Home | 69.8% | 22.1% | 6.7% | 0.2% |
| Explore | 80.4% | 8.7% | 10.5% | 0.4% |
| Destination | 83.7% | 8.8% | 7.4% | 0.1% |
| Packages | 75.5% | 16.3% | 7.0% | 1.2% |
| Planner | 74.5% | 24.5% | 0.7% | 0.3% |
| Login | 97.6% | 2.0% | 0.3% | 0.1% |
| Dashboard | 81.1% | 12.2% | 3.5% | 2.0% |
| Provider | 94.2% | 4.8% | 0.8% | 0.1% |
| Admin | 92.4% | 4.4% | 0.6% | 2.6% |

Target is roughly 65 / 25 / 7 / 3. Home and Planner are on target. Catalogue pages carry no dark
band by design, so their navy comes only from nav, footer and text; Explore and Destination also
show photographic destination imagery, which pushes the sage/slate bucket above 7%.

### Verification

- `npm run build` — pass; `npm run lint` — 0 errors, 42 warnings (unchanged baseline); `npm test` — 42/42 pass.
- Screenshots at 1440, 768 and 375 px in light for home, explore, packages and login; no horizontal overflow at any width.
- Known limits: full-page captures do not scroll, so lazy destination photos appear as empty frames in the captures; the signed-in and signed-out API calls also hit the development rate limiter during repeated runs.

---

## 16. Phase D — accessibility controls (finished 2026-12-06)

The two ⛔ items from section 8 are implemented.

### What changed

| Area | Change |
| --- | --- |
| Context | New `AccessibilityContext` keeps a three-step text size (`0/1/2` → 100/112.5/125% root font) and a high-contrast switch. Both persist under `incredible-india-font-scale` / `incredible-india-contrast`. |
| Pre-paint | The `index.html` boot script applies the saved theme, text size and contrast classes before React mounts, so there is no flash of the wrong size. |
| UI | `AccessibilityMenu` in the navigation (desktop and the mobile drawer): 44px text-size buttons with `aria-pressed`, and a `role="switch"` contrast toggle. Closes on Escape with focus returned, and on outside click. |
| Styles | `html.font-scale-1/2` scale the rem base, so every Tailwind size follows. `html.high-contrast` uses white page, solid `#0b1420` text, 2px card/input/outline borders, underlined content links and a 3px focus ring; the dark variant uses `#0b1420` page and pure white text. |
| Header | The navigation row can wrap and the language trigger is icon-only on desktop, so the largest text size no longer overflows the header at 1440/1280/1024. |
| i18n | New `a11y` block in `en.json` (other locales fall back to English). |

### Verification

- `npm run build` pass; `npm run lint` 0 errors, 43 warnings (one new `only-export-components` note, same class as `ThemeContext`); `npm test` 42/42 pass.
- Browser: menu opens from the header and the drawer, text size switches to 20px root and survives a reload, high contrast computes a white body and `rgb(107,122,139)` card border, Escape closes the panel and returns focus.
- Layout: 0 horizontal overflow at 1440, 1280, 1024, 768 and 375 with the largest text size and high contrast on.
- MongoDB 8.2 service confirmed running (`ping: 1`) and `/api/health` returns success before verification.

---

## 17. Phase E — server-side field ownership (finished 2026-12-06)

Closes the mass-assignment hole in section 9 and the unchecked review target.

### What changed

| Area | Change |
| --- | --- |
| Listing create | `POST /api/businesses` now writes only `name, type, destination, destinationName, description, images, contact, languagesSpoken, guideFeeINR`. `owner` is the caller, `status` is always `pending`, `verified` is false and counters start at zero, whatever the body says. |
| Listing update | `PUT /api/businesses/:id` applies the same allowlist, so an owner cannot grant themselves `approved`, `verified`, a rating or inflated analytics. Ownership check is unchanged. |
| Destination reference | Create and update reject a missing or malformed `destination` with 400 instead of storing a dangling reference. |
| Review create | `POST /api/reviews` validates `itemId` and requires the referenced destination/hotel/experience/business to exist (404 otherwise), and rejects ratings outside 1–5 (400). |
| Tests | New `server/test/security.test.js` (6 tests) covers forged owner/status/verified/rating/analytics on create and update, cross-provider edits (403), unknown destinations (400) and invalid review targets/ratings. Suite is now 48 tests. |

### Verification

- `node --test test/security.test.js` — 6/6 pass; full `npm test` — 48/48 pass.
- Browser: provider signs in, edits a listing in `/provider/:id/edit`, saves; the description changed while `status`, `rating` and `verified` stayed as they were. The test edit was reverted in the dev database afterwards.
- `npm run build` pass; `npm run lint` 0 errors, 43 warnings (unchanged).

---

## 18. Phase F — dependency audit and booking access (finished 2026-12-07)

### Dependency audit

| Tree | Before | After | Remaining |
| --- | --- | --- | --- |
| `server` | 8 (3 moderate, 4 high, 1 critical: `proxy-addr` IP spoofing) | 4 moderate | `express` → `qs` advisories; `npm audit fix` offers no non-breaking path (Express 5 is a major upgrade) |
| `client` | 15 (1 low, 8 moderate, 5 high, 1 critical: `cross-spawn` Windows command injection) | 4 moderate | `vite-plugin-pwa` → `glob`/`minimatch`/`workbox-build` chain; the suggested 1.1.0 version conflicts with Vite 8 (its peer range ends at 7) |

`npm audit fix` was applied in both trees (lockfiles updated, `package.json` ranges unchanged) and the server suite, client build and lint were re-run afterwards.

### Booking ownership and access

| Area | Change |
| --- | --- |
| Guide self-booking | A provider can no longer request a booking on a listing they own (`400`). |
| Booking read | Traveller, owning provider or admin only (`403` otherwise). Listing ownership is resolved with a `Business.exists({ _id, owner })` lookup, and the populated listing no longer includes `owner`, so booking payloads never carry the provider's account id. |
| Status transitions | Same ownership lookup; traveller-only cancel, provider-only accept/decline/complete, admins may apply any valid transition. |
| Payment confirmation | `verify-payment` now refuses non-package bookings before touching payment state. |
| Tests | `server/test/bookingAccess.test.js` (7 tests): anonymous `401`s, cross-traveller read/cancel/pay/verify `403`, cross-provider read/accept `403` and provider-list scoping, no provider id in payloads, own-listing `400`, guide payment `400`, unknown and malformed ids `404`. |

### Verification

- `npm test` — **55/55** pass (48 previous + 7 new).
- `npm run build` — pass; `npm run lint` — 0 errors, 43 warnings (unchanged).
- Browser (installed Chrome at 1440×900 with the demo traveller and provider): `/my-bookings` rendered the package booking and guide request, `/provider/bookings` rendered guide requests and the availability calendar; **0 console errors, 0 horizontal overflow**.
- `server/.env` currently sets `PORT=0`, so the dev API was started with `PORT=5000 npm run dev` for the browser check.

---

## 19. Phase G — API documentation (finished 2026-12-07)

| Area | Change |
| --- | --- |
| Spec | `server/docs/openapi.js` — OpenAPI 3.0.3, **95 operations** in 19 tags, bearer security on protected routes, optional auth on trip sharing and recommendations, path parameters generated from each route template, `Error` schema and CSV response for the bookings export. |
| UI | `/api/docs` serves Swagger UI (authorization persisted between reloads); `/api/docs/openapi.json` serves the raw spec. Mounted after the API routers. |
| Drift test | `server/test/openapi.test.js` compares the Express router stack with the spec **in both directions**, checks security on representative public/protected/optional routes, checks path parameters and asserts both endpoints respond. A new undocumented route fails the suite. |
| Dependency | `swagger-ui-express` added as a runtime dependency; `npm audit` stays at 4 moderate (the Express/`qs` advisories from Phase F). |

### Verification

- `node --test test/openapi.test.js` — 5/5.
- `npm test` — **60/60**.
- Live API: `/api/docs/openapi.json` and `/api/docs/` both return 200.
- Browser (installed Chrome at 1280×900): Swagger UI titled “Incredible India API” rendered **95 operations in 19 tags**, Authorize control present, **0 console errors**.

---

## 20. Phase E1 — Chaupal community MVP (finished 2026-12-07)

The About page was retired as approved: it left the navbar and footer, `/about` redirects to `/community`, and the page component was deleted. The MIT credit line now lives in the footer and on `/community/guidelines`, along with the contact route for takedown requests.

### Backend

| Area | Implementation |
| --- | --- |
| Models | `Board` (state/theme, rules, official, follower and post counts), `Post` (five types, sanitised body + server-rendered `bodyHtml`, four images with alt/credit, language, destination, score, hot score, status, reports, soft delete, edit marker), `Comment` (parent, depth 1–3, score, status), `Vote` (unique per user and target, upvote-only toggle), `Report` (five reasons, pending/actioned/dismissed, handler), `CommunityUpload` (ownership, dimensions, credit, used-by-post). `SavedItem` accepts `post`; `User` gained `username`, community-block fields and `isDemo`; `AdminActivity` gained post/comment/board targets; `Trip` gained `isDemo`. |
| Routes | Public reads for boards, feeds, posts, comments, profiles and guidelines; authenticated writes for posts, comments, votes, saves, reports and uploads; author-only edit/delete with field whitelists. Admin routes are mounted separately at `/api/admin/community` (queue, actions, boards) and documented in OpenAPI. |
| Feeds | Cursor pagination; Hot (`log10(max(score,1)) + age/45000`), New and Top with today/week/month/all ranges; board, type, language, destination filters; `$text` search on title and body with title weight 5. |
| Abuse controls | Login required to write, guests read everything; hourly post/comment and per-minute vote limits with stricter limits under 24 hours, including link allowances; duplicate-content and banned-word checks; blocked accounts cannot write; three distinct pending reports auto-hide and queue the item (`COMMUNITY_REPORT_HIDE_THRESHOLD`, default 3). |
| Uploads | JPEG/PNG/WebP verified by magic bytes, 5 MB each, four per post, re-encoded to WebP at most 1600 px, EXIF/GPS removed by re-encoding; Cloudinary when `CLOUDINARY_URL` is set, otherwise local disk (`COMMUNITY_UPLOAD_DIR`). Local disk is **not persistent** on free hosting. |
| Text safety | Raw HTML stripped, small Markdown subset rendered server-side, external links `rel="noopener noreferrer nofollow ugc"`, same-site links stay internal. |
| Admin | Moderation queue grouped by item with Hide, Restore, Remove, Block author and Dismiss; board create/edit/archive; every action recorded in the existing activity log. Admin analytics exclude demo users and demo trips unless “include demo data” is checked. |
| Seed | `npm run seed:community` (additive, no fake members): all 36 states/UTs, nine theme boards and three official posts by the real admin account. |

### Frontend

| Area | Implementation |
| --- | --- |
| Feed `/community` | Three columns on desktop (sticky board list, feed, sticky board panel), two columns with a board drawer on tablet, one column with a slide-over and floating create button on mobile; Hot/New/Top tabs, Top ranges, card/compact toggle, language/type/destination filters, skeletons, empty/error states, back-to-top and infinite cursor loading. |
| Post card | Vote column with screen-reader announcement, board chip, author handle, Official/Demo badges, relative time, edited marker, language and destination chips, title, three-line preview, up to four images, comments, Save, Share (copy link) and Report. |
| Post detail | Full sanitised body, `PhotoGallery` lightbox, save/share/report, reply box, threaded comments to three levels with indent guides, collapse, Best/New/Old sorting, inline reply/edit/delete, “load more replies” and comment deep links. |
| Create/edit | Type tabs, board picker, 150-character title, Markdown subset, drag-and-drop images with previews, remove and required alt text, destination, language, local draft autosave. |
| Profile | `/community/u/:username` with posts, comments, owner-only private Saved tab, upvotes received and badges (including Demo). |
| Guidelines | `/community/guidelines` with rules, report reasons, delete-my-content explanation, takedown contact and the MIT credit. |
| Accessibility | Labelled vote/save/reply/menu controls, visible focus, `aria-pressed`/`aria-selected`, live vote announcements, keyboard-operable dialogs and drawers, RTL mirroring for Urdu/Sindhi/Kashmiri, reduced-motion respect. |
| Admin UI | `/admin/community` moderation queue and boards manager; `/admin` overview has the include-demo toggle. |

### Multilingual text index fix

The first demo seed failed with `language override unsupported: bn`. MongoDB treats a field named `language` as the text index language override, so the post content language (`hi`, `bn`, `ta`, …) was being read as a search language. The `post_text` index now uses `default_language: 'none'` and `language_override: 'searchLanguage'`; the existing dev index was dropped and rebuilt. A regression test creates Hindi, Bengali and Tamil posts and searches Devanagari text.

### Demo content (opt-in)

| Item | Result |
| --- | --- |
| Scripts | `npm run seed:community-demo` and `npm run unseed:community-demo`; everything carries `isDemo: true`. Reruns are idempotent (fixed seed keys, cached downloads, deterministic UTC-day timestamps). |
| Users | Eight `demo_traveller_1…8` accounts with random 64-character passwords that are never printed; none can sign in. |
| Posts | 30 posts across 13 boards in all five types: 23 English, 4 Hindi, 2 Bengali, 1 Tamil; 67 threaded comments up to three levels and 194 votes. Includes questions, long threads, unanswered posts and one trip report linked to a demo shared trip. |
| Images | 50 Pexels photos, each downloaded through the normal pipeline (WebP, ≤1600 px, EXIF stripped, ≤5 MB) with meaningful alt text, photographer, source URL and licence stored on the image. Credits: `docs/DEMO_CONTENT_CREDITS.md`. |
| Analytics | Demo users and trips are excluded from admin KPIs and charts by default; the overview toggle changes the user KPI from 5 to 13 with the demo data present. |
| Unseed | Removed 30 posts, 67 comments, 194 votes, 50 images, one trip and eight users. Real posts, comments, users and votes were unchanged before and after; a second sweep also removes leftover local `demo-*.webp` files if an earlier run was interrupted. |

### Verification

- `server && npm test` — **76/76** pass (75 previous + the multilingual/search regression).
- `client && npm test` — **11/11** pass (VoteButton, PostCard, CommentTree); Vitest prints two `act(...)` warnings from the async reply test but the assertions pass.
- `client && npm run build` — pass; `npm run lint` — **0 errors, 49 warnings** (pre-existing `set-state-in-effect`/hook notes and one unused import, unchanged in kind).
- Browser (installed Chrome, guest + admin): at **1440**, **768** and **375** px the feed had **0 horizontal overflow and 0 console errors**. Desktop showed 12 cards initially with 10 Demo badges, all three sort tabs, Top ranges (Today/This week/This month/All time), sidebar and right panel; tablet hid the sidebar behind a working drawer; mobile showed the slide-over and floating create control. Post detail loaded both gallery images, four comment items and three reply controls; Hindi/Bengali/Tamil posts showed the `HI`/`BN`/`TA` tag and Demo badge; the demo profile showed 13 Demo markers, the upvotes-received stat and Demo badge; the trip-report post opened; admin toggle loaded.
- `seed:community-demo` → `unseed:community-demo` → `seed:community-demo` was run in that order; the final state leaves the 30 demo posts, 67 comments, 50 images, eight users and one demo trip in the dev database for review.

### Remaining risks

- Local image storage is not persistent on free hosting; set `CLOUDINARY_URL` (or attach a persistent disk) and `PUBLIC_SERVER_URL` before deploying.
- Pexels does not require attribution, but credits are stored per image and listed in `docs/DEMO_CONTENT_CREDITS.md`; if the demo is ever published, keep that file with the project.
- The demo trip is stored and linked from the trip-report post, but the visible “shared trip” card is an E2 item.
- E2 work (follows/My feed, notifications, destination discussions, dashboard Saved, activity badges, read-aloud, delete-my-content) is not part of this pass.
