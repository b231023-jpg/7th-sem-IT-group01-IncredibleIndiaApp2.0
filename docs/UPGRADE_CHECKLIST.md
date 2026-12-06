# Incredible India — Upgrade Completion Checklist

Last audited: 2026-12-06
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
| 5 | External booking links with “you are leaving YatraMitra” notice | **MISSING** | Only Google Maps (`LiveTravelPanel`) and WhatsApp inquiry links exist. Browser scan of a destination page found one `target="_blank"` Maps link, no hotel/tour/train/flight partner links and no leaving notice. |
| 6 | Destination Leaflet map and photo gallery with lightbox | **PARTIAL** | Gallery is complete and verified: `PhotoGallery.jsx` opens a native dialog, arrow-key navigation works, focus returns on close. Leaflet is not installed and `.leaflet-container` is absent from the destination page. |
| 7 | Explore filters: state + category + season together | **DONE** | `Explore.jsx` keeps all filters in URL params. Browser test selected `state=Rajasthan`, `category=History`, `season=winter`; URL became `/explore?state=Rajasthan&category=History&season=winter` and 2 matching destination cards rendered. |
| 8 | Wishlist/saved-item bonus and “Why we suggest this” reasons | **PARTIAL** | `recommendationService.js` already generates real interest/budget/season/hidden-gem reasons, and `/api/ai/recommend` returns them. **Missing:** saved items are not read by the recommender, and `Dashboard.jsx` discards `reasons`, so no reason line is shown. |
| 9 | Image/video optimisation, lazy loading, code-splitting, PWA/offline | **PARTIAL** | `App.jsx` lazy-loads every route; `vite.config.js` splits vendor chunks and configures `vite-plugin-pwa` with app-shell precache plus API/photo runtime caching. `Scene.jsx`, `PhotoGallery.jsx` and attraction images lazy-load; hero poster is eager with `fetchPriority="high"`. **Missing:** no responsive `srcset`/intrinsic dimensions for all photos, no image compression pipeline, and offline support is limited to previously visited data. |
| 10 | Hero fallback and poster on slow/mobile connections | **DONE** | `CinematicHero.jsx` uses a mobile/desktop WebP poster, `preload="metadata"`, mobile MP4 vs desktop WebM, a desktop MP4 fallback source, `onError` → poster-only state, reduced-motion opt-in and an explicit “video unavailable” status. |

---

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
| Group budget splitter | ⛔ | No participants, expenses, balances, or settlements |
| Packing checklist per trip | ⛔ | Only a browser-local general safety checklist exists |
| Drag-and-drop itinerary reordering | ⛔ | No drag library, reorder UI, or persistence |
| Itinerary order survives refresh | ⛔ | Depends on reordering feature |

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
| Real local-guide booking workflow | ⛔ | No `Booking` model/APIs/status/history |
| Availability calendars | ⛔ | Not implemented |
| Secure payment verification | 🟡 | Razorpay signature verification exists; no booking record is created or confirmed |
| No fake booking confirmation | ✅ | UI does not claim a confirmed booking; falls back to WhatsApp inquiry |
| Tour packages + management | ⛔ | No package model/routes/pages |
| My Bookings page | ⛔ | No bookings to list |
| Genuine external hotel/tour links | 🟡 | Google Maps + WhatsApp links only; no hotel/tour booking partners |
| Clear “leaving Incredible India” notice | ⛔ | Not implemented for external links |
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
| Wishlist/saved-item bonus | ⛔ | Saved items are not read by the recommender |
| Genuine recommendation explanations | ✅ | Reasons generated from actual matched fields |
| Interactive destination map | 🟡 | OSM nearby places list + external Maps link; no embedded destination map |
| Destination photo gallery + lightbox | ✅ | `PhotoGallery.jsx` with keyboard navigation |
| Real coordinates/photos correctly associated | 🟡 | Coordinates used for live data; association not fully audited |
| Explore filters by state/category/season | ✅ | Plus search, hidden gems, trending |
| Keyword sentiment classification | ⛔ | No sentiment field or admin filter |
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
| Feedback inbox | 🟡 | APIs exist; no admin page |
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
| Adjustable font sizes | ⛔ | No control |
| High-contrast mode | ⛔ | Dark mode only, no high-contrast mode |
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
| Business mass-assignment | ⛔ | `Object.assign(business, req.body)` still allows owner/status/rating changes |
| JWT auth/authorisation | ✅ | Bearer + cookie, verification, role checks |
| RBAC | 🟡 | Admin/provider guards exist; provider ownership checks partial |
| Payment order/verification integrity | 🟡 | Amount read from DB, signature verified; no booking/payment state machine |
| Input validation/sanitisation | 🟡 | Mongoose validation + some manual checks; not centralised |
| File upload security | ➖ | No upload feature |
| Review ownership/existence validation | 🟡 | Ownership enforced; item existence not checked before create |
| Booking ownership/access | ⛔ | No booking model |
| Protected admin APIs | ✅ | Router-level `protect + authorize('admin')` |
| Production error handling | 🟡 | Stack hidden in production; no structured error codes |
| Dependency vulnerabilities | 🟡 | `npm audit` reports 8 issues (1 critical) in server tree; not remediated in this pass |
| Never trust client prices/roles/status | 🟡 | Payments derive amount; trip sharing is server-controlled; other endpoints still need audit |

---

## 10. Engineering and deployment

| Requirement | Status | Notes |
| --- | --- | --- |
| OpenAPI/Swagger docs + UI | ⛔ | No spec or Swagger UI |
| Backend tests | 🟡 | **New:** 10 integration tests for sharing/QR/privacy/mass assignment |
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

1. **Accessibility controls** — font-size control, high-contrast mode, full keyboard/screen-reader audit.
2. **Remaining 8 languages** — `ne, sa, sd, ks, doi, brx, mni, sat`, with RTL for `sd`/`ks`, Noto Meiytei Mayek/Ol Chiki, and UI translation coverage.
3. **Booking domain** — `Booking` model, availability, statuses, history, My Bookings, admin booking management, payment-to-booking linkage.
4. **Travel tools** — group budget splitter, packing checklist, drag-and-drop itinerary with persistence.
5. **Safety services** — OSM hospitals/police/ATMs + state-specific emergency contacts from authoritative sources.
6. **Reviews/admin** — keyword sentiment, admin review moderation, feedback inbox UI, destination/package management, activity log.
7. **Security** — business mass-assignment, review item existence, booking ownership, dependency audit, upload security when uploads exist.
8. **Engineering** — OpenAPI/Swagger, frontend/E2E tests, Dockerfiles/Compose, deployment verification.
9. **Data quality** — per-photo licence/attribution records, annual festival update workflow, crowd estimates labelled as estimates.
10. **Performance/PWA** — measure mobile Core Web Vitals, refine API caching for authenticated data.

> Anything marked ⛔ or 🟡 above is **not** claimed as complete. The QR/trip-sharing requirement added at the end of the brief is complete and verified.
