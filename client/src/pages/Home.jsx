import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView, animate, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Search, Sparkles, Leaf, Users, ArrowRight, ChevronLeft, ChevronRight,
  Quote, ShieldCheck, Wallet, MapPinned, Compass, BadgeCheck, Languages,
  BedDouble, UserCheck, PhoneCall, Store, MessageSquareWarning, ShieldAlert,
  WifiOff, Accessibility, Mic, Clock, UtensilsCrossed, Mountain, Landmark,
  Flower2, Umbrella, Camera, Music2,
} from 'lucide-react';
import DestinationCard from '../components/cards/DestinationCard';
import ExperienceCard from '../components/cards/ExperienceCard';
import CinematicHero from '../components/home/CinematicHero';
import Scene from '../components/visuals/Scene';
import { SkeletonGrid } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';
import api from '../services/api';
import { HERO_BACKDROPS, MOOD_BACKGROUND, MOOD_IMAGES } from '../utils/imageData';

const SEARCH_SUGGESTIONS = ['Jabalpur', 'Bhedaghat', 'Pachmarhi', 'Khajuraho', 'Goa', 'Kerala', 'Rajasthan'];

const TRUST_STRIP = [
  { icon: BadgeCheck, key: 'trustVerified' },
  { icon: Sparkles, key: 'trustPlanning' },
  { icon: Users, key: 'trustLocal' },
  { icon: ShieldCheck, key: 'trustSafety' },
  { icon: Languages, key: 'trustLanguages' },
];

const MOODS = [
  { emoji: '🌿', label: 'Escape into Nature', tag: 'nature', icon: Leaf },
  { emoji: '🏔️', label: 'Adventure', tag: 'adventure', icon: Mountain },
  { emoji: '🏛️', label: 'History & Culture', tag: 'heritage', icon: Landmark },
  { emoji: '🍜', label: 'Food Explorer', tag: 'food', icon: UtensilsCrossed },
  { emoji: '🧘', label: 'Peace & Spirituality', tag: 'spiritual', icon: Flower2 },
  { emoji: '🏖️', label: 'Relax & Unwind', tag: 'beach', icon: Umbrella },
  { emoji: '📸', label: 'Photography', tag: 'photography', icon: Camera },
  { emoji: '🎉', label: 'Fun & Nightlife', tag: 'nightlife', icon: Music2 },
];

const TESTIMONIALS = [
  {
    name: 'Aisha, Bengaluru',
    trip: 'Planned a 4-day Pachmarhi trip',
    quote:
      "I typed my budget and how many days off I had, and got a real plan — not a blog post. Found a waterfall I'd never even heard of.",
  },
  {
    name: 'Rohan, Delhi',
    trip: 'Booked a homestay via a local guide listing',
    quote:
      'The local guide we booked through Incredible India knew Orchha better than any guidebook. That entire day was the highlight of the trip.',
  },
  {
    name: 'Meera, Pune',
    trip: 'Used the hidden-gem suggestion near Khajuraho',
    quote:
      "We were set on Khajuraho, but the app nudged us toward Orchha for a day too — quieter, cheaper, and honestly just as stunning.",
  },
];

const CONFIDENCE_CARDS = [
  {
    icon: BedDouble,
    title: 'Verified stays & homestays',
    text: 'Every hotel and homestay listing is checked by our team before it goes live — not open, unmoderated submissions.',
    to: '/hotels',
    cta: 'Browse stays',
  },
  {
    icon: UserCheck,
    title: 'Trusted local guides',
    text: "Guides are listed with real experience and specialties, so you know who you're booking before you arrive.",
    to: '/guides',
    cta: 'Meet guides',
  },
  {
    icon: PhoneCall,
    title: 'Safety info & emergency numbers',
    text: "State-wise emergency numbers and a pre-trip safety checklist — this app doesn't connect to live dispatch, so always call directly in a real emergency.",
    to: '/safety',
    cta: 'View safety info',
  },
  {
    icon: Accessibility,
    title: 'Accessibility-friendly filtering',
    text: 'Filter destinations by general terrain guidance — wheelchair-friendly stops, step-free walkways and more. Editorial guidance, not a certified audit.',
    to: '/explore?wheelchairFriendly=true',
    cta: 'Filter destinations',
  },
  {
    icon: WifiOff,
    title: 'Works offline, once visited',
    text: "Install Incredible India as an app and pages you've already opened — plans, destinations, photos — stay available without signal.",
    to: null,
    cta: null,
  },
  {
    icon: Languages,
    title: 'Multilingual by design',
    text: 'The whole platform is available in English, Hindi, Marathi, Bengali, Tamil and Telugu — not just a translated homepage.',
    to: null,
    cta: null,
  },
];

const ROADMAP_ITEMS = [
  { icon: MessageSquareWarning, label: 'Fake review detection' },
  { icon: ShieldAlert, label: 'Tourism scam alerts' },
  { icon: Mic, label: 'Voice assistant' },
];

const JOURNEY_STAGES = [
  { id: 'discover', label: 'Discover' },
  { id: 'plan', label: 'Plan' },
  { id: 'book', label: 'Book' },
  { id: 'experience', label: 'Experience' },
  { id: 'safely', label: 'Travel Safely' },
  { id: 'support-local', label: 'Support Local' },
  { id: 'memories', label: 'Save Memories' },
];

const SAMPLE_ITINERARY = {
  destination: 'Pachmarhi, Madhya Pradesh',
  travelers: '2 travelers · 3 days',
  estCost: '₹8,400',
  days: [
    {
      label: 'Day 1',
      stay: 'Check in — Hillside homestay, Pachmarhi',
      activities: 'Bee Falls + evening market walk',
      food: 'Local thali at a family-run dhaba',
    },
    {
      label: 'Day 2',
      stay: 'Same homestay',
      activities: 'Pandav Caves, then Dhoopgarh sunset point with a local guide',
      food: 'Packed lunch + Dhoopgarh chai stall',
    },
    {
      label: 'Day 3',
      stay: 'Check out by 11 AM',
      activities: 'Rajendragiri viewpoint, then departure',
      food: 'Breakfast at the homestay',
    },
  ],
  safetyTip: 'Evenings above 1,000m get cool fast — carry a light jacket even in summer.',
};

function AnimatedNumber({ value, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className="font-display text-4xl font-semibold sm:text-5xl">
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

function useCarouselScroll() {
  const trackRef = useRef(null);
  function scrollBy(dir) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.85), behavior: 'smooth' });
  }
  return { trackRef, scrollBy };
}

/** Slim scroll-spy rail (desktop only) that tracks which stage of the
 * Discover → Plan → Book → Experience → Travel Safely → Support Local →
 * Save Memories journey the visitor is currently scrolled past, and lets
 * them jump straight to any stage. Purely a wayfinding aid — it never
 * blocks scrolling and adds no extra network requests. */
function JourneyRail() {
  const [active, setActive] = useState('discover');
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    function onScroll() {
      const anchor = window.innerHeight * 0.4;
      let current = JOURNEY_STAGES[0].id;
      for (const stage of JOURNEY_STAGES) {
        const el = document.getElementById(stage.id);
        if (el && el.getBoundingClientRect().top <= anchor) current = stage.id;
      }
      setActive(current);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function goTo(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  return (
    <div className="fixed end-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex">
      {JOURNEY_STAGES.map((stage) => {
        const isActive = active === stage.id;
        return (
          <button key={stage.id} type="button" onClick={() => goTo(stage.id)} className="group flex items-center gap-2" aria-label={`Jump to ${stage.label}`}>
            <span
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100 ${
                isActive ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900' : 'bg-white text-charcoal-900 dark:bg-charcoal-800 dark:text-white'
              }`}
            >
              {stage.label}
            </span>
            <span
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                isActive ? 'scale-125 bg-gold-500 ring-4 ring-gold-500/25' : 'bg-charcoal-900/25 dark:bg-white/30'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

/** Interactive sample itinerary preview for the AI Planner feature section —
 * a concrete stand-in (not the live planner) showing the shape of what the
 * real AI Planner (see /planner) generates: day-by-day stay, activities,
 * food and a safety tip. */
function ItineraryPreview() {
  const [activeDay, setActiveDay] = useState(0);
  const day = SAMPLE_ITINERARY.days[activeDay];

  return (
    <motion.div
      className="card overflow-hidden p-0"
    >
      <div className="flex items-center justify-between border-b border-stone px-5 py-3 dark:border-white/10">
        <div>
          <p className="text-sm font-semibold">{SAMPLE_ITINERARY.destination}</p>
          <p className="text-xs text-charcoal-800/80 dark:text-ivory/80">{SAMPLE_ITINERARY.travelers}</p>
        </div>
        <span className="chip !border-sage-500/30 !text-charcoal-700 dark:!text-sage-300">Sample plan</span>
      </div>

      <div className="flex gap-1.5 px-5 pt-4">
        {SAMPLE_ITINERARY.days.map((d, i) => (
          <button
            key={d.label}
            type="button"
            onClick={() => setActiveDay(i)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              activeDay === i
                ? 'bg-charcoal-800 text-gold-300 dark:bg-gold-500 dark:text-charcoal-900'
                : 'bg-black/5 text-charcoal-800/80 hover:bg-black/10 dark:bg-white/10 dark:text-ivory/80 dark:hover:bg-white/15'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeDay}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          className="space-y-3 px-5 py-4"
        >
          <div className="flex items-start gap-2.5 text-sm">
            <BedDouble size={16} className="mt-0.5 shrink-0 text-charcoal-700" />
            <span className="text-charcoal-800/80 dark:text-ivory/75">{day.stay}</span>
          </div>
          <div className="flex items-start gap-2.5 text-sm">
            <MapPinned size={16} className="mt-0.5 shrink-0 text-charcoal-700" />
            <span className="text-charcoal-800/80 dark:text-ivory/75">{day.activities}</span>
          </div>
          <div className="flex items-start gap-2.5 text-sm">
            <UtensilsCrossed size={16} className="mt-0.5 shrink-0 text-charcoal-700" />
            <span className="text-charcoal-800/80 dark:text-ivory/75">{day.food}</span>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between border-t border-stone px-5 py-3 dark:border-white/10">
        <span className="text-xs text-charcoal-800/80 dark:text-ivory/80">Estimated total cost</span>
        <span className="font-display text-base font-semibold text-charcoal-700 dark:text-sage-300">{SAMPLE_ITINERARY.estCost}</span>
      </div>
      <div className="flex items-start gap-2 bg-gold-50 px-5 py-3 text-xs text-charcoal-800/80 dark:bg-gold-500/10 dark:text-ivory/80">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-charcoal-700 dark:text-gold-300" />
        {SAMPLE_ITINERARY.safetyTip}
      </div>
    </motion.div>
  );
}

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  // Keep the last chosen mood for this browser tab so the selected ring is
  // still visible when the visitor comes back from the Explore results.
  const [selectedMood, setSelectedMood] = useState(() => {
    try {
      return sessionStorage.getItem('ym:travelMood') || '';
    } catch {
      return '';
    }
  });
  const [searchFocused, setSearchFocused] = useState(false);
  const [trending, setTrending] = useState(null);
  const [hiddenGems, setHiddenGems] = useState(null);
  const [localExperiences, setLocalExperiences] = useState(null);
  const [error, setError] = useState(false);
  const { trackRef, scrollBy } = useCarouselScroll();

  async function load() {
    setError(false);
    setTrending(null);
    setHiddenGems(null);
    setLocalExperiences(null);
    try {
      const [tRes, hRes, eRes] = await Promise.all([
        api.get('/destinations', { params: { trending: true, limit: 8 } }),
        api.get('/destinations', { params: { hiddenGems: true, limit: 3 } }),
        api.get('/experiences', { params: { limit: 4 } }),
      ]);
      setTrending(tRes.data.data);
      setHiddenGems(hRes.data.data);
      setLocalExperiences(eRes.data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="overflow-x-clip">
      <JourneyRail />
      {/* ============ CINEMATIC HERO ============ */}
      <CinematicHero />

      {/* ============ DISCOVERY BAR ============ */}
      <section className="relative z-10 border-b border-stone bg-white dark:border-white/10 dark:bg-charcoal-950">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,28rem)_1fr] lg:items-center lg:gap-10 lg:px-8">
          <div className="relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(`/explore?search=${encodeURIComponent(search)}`);
              }}
              className="flex items-center gap-2 rounded-control border border-stone bg-white p-2 shadow-raise shadow-charcoal-950/5 dark:border-white/15 dark:bg-charcoal-900"
            >
              <label htmlFor="home-destination-search" className="sr-only">
                {t('home.searchPlaceholder')}
              </label>
              <Search size={18} className="ms-2 shrink-0 text-charcoal-800/80 dark:text-ivory/80" aria-hidden="true" />
              <input
                id="home-destination-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                placeholder={t('home.searchPlaceholder')}
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-charcoal-950 placeholder:text-charcoal-800/80 focus:outline-none dark:text-ivory dark:placeholder:text-ivory/75"
              />
              <button type="submit" className="btn-primary !px-4 !py-2.5">
                {t('common.search')}
              </button>
            </form>
            <AnimatePresence>
              {searchFocused && (
                <motion.div
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-card border border-stone bg-white p-2 shadow-glass dark:border-white/15 dark:bg-charcoal-900"
                >
                  <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-charcoal-800/80 dark:text-ivory/80">
                    {t('home.popularSearches')}
                  </p>
                  {SEARCH_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => navigate(`/explore?search=${encodeURIComponent(suggestion)}`)}
                      className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-start text-sm text-charcoal-950/80 transition-colors hover:bg-black/5 dark:text-ivory/80 dark:hover:bg-white/10"
                    >
                      <Search size={13} className="text-charcoal-800/80 dark:text-ivory/80" aria-hidden="true" />
                      {suggestion}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
            {TRUST_STRIP.map(({ icon: Icon, key }) => (
              <span key={key} className="flex items-center gap-2 text-xs font-medium text-charcoal-800/80 dark:text-ivory/80 sm:text-sm">
                <Icon size={15} className="shrink-0 text-charcoal-700 dark:text-gold-300" aria-hidden="true" />
                {t(`home.${key}`)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ============ STATS ============ */}
      <div className="relative border-t border-stone bg-white dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="text-center">
            <AnimatedNumber value={10000} suffix="+" />
            <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('home.statsDestinations')}</p>
          </div>
          <div className="text-center">
            <AnimatedNumber value={25000} suffix="+" />
            <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('home.statsExperiences')}</p>
          </div>
          <div className="text-center">
            <AnimatedNumber value={50000} suffix="+" />
            <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('home.statsTravelers')}</p>
          </div>
          <div className="text-center">
            <span className="font-display text-4xl font-semibold sm:text-5xl">AI</span>
            <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('home.statsAI')}</p>
          </div>
        </div>
      </div>

      {/* ============ TRAVEL MOOD PICKER ============ */}
      <section
        aria-labelledby="travel-mood-heading"
        className="relative overflow-hidden bg-cover bg-[position:20%_60%] py-16 sm:bg-center sm:py-20 lg:py-24"
        style={{ backgroundImage: `url(${MOOD_BACKGROUND})` }}
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-ivory/30" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center sm:mb-12">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-charcoal-700">
              <Compass size={13} aria-hidden="true" /> Start with a feeling, not a form
            </p>
            <ScrollTitle as="h2" id="travel-mood-heading" className="mt-3 font-display text-3xl font-semibold text-charcoal-950 sm:text-4xl">
              What's your travel mood?
            </ScrollTitle>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-charcoal-800/80">
              Pick a mood and we'll surface destinations that actually match it — no generic top-10 lists.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-11">
            {MOODS.map((m) => {
              const image = MOOD_IMAGES[m.tag];
              const Icon = m.icon;
              const selected = selectedMood === m.tag;
              return (
                <motion.button
                  key={m.tag}
                  type="button"
                  onClick={() => {
                    setSelectedMood(m.tag);
                    try {
                      sessionStorage.setItem('ym:travelMood', m.tag);
                    } catch {
                      // Storage can be unavailable in private browsing; the
                      // recommendation link must still work.
                    }
                    navigate(`/explore?tag=${m.tag}`);
                  }}
                  aria-pressed={selected}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className="group flex flex-col items-center gap-3 rounded-2xl p-1 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
                >
                  <span
                    className={`relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-white shadow-[0_12px_30px_-16px_rgba(15,35,64,0.55)] transition-all duration-300 sm:h-28 sm:w-28 lg:h-32 lg:w-32 ${
                      selected
                        ? 'border-gold-500 ring-2 ring-gold-500/30'
                        : 'border-gold-300/80 group-hover:border-gold-500 group-hover:shadow-[0_18px_38px_-16px_rgba(15,35,64,0.6)]'
                    }`}
                  >
                    {image ? (
                      <img
                        src={image}
                        alt=""
                        width="360"
                        height="360"
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <span className="text-4xl" aria-hidden="true">{m.emoji}</span>
                    )}
                    <span className="absolute bottom-1 end-1 flex h-7 w-7 items-center justify-center rounded-full border border-ivory/90 bg-gold-500 text-charcoal-950 shadow-sm">
                      <Icon size={14} strokeWidth={2} aria-hidden="true" />
                    </span>
                  </span>
                  <span
                    className={`text-sm font-semibold transition-colors ${
                      selected ? 'text-charcoal-700' : 'text-charcoal-950 group-hover:text-charcoal-700'
                    }`}
                  >
                    {m.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ TRENDING CAROUSEL ============ */}
      <section className="py-16">
        <div className="mx-auto flex max-w-7xl items-end justify-between px-4 sm:px-6 lg:px-8">
          <div>
            <ScrollTitle as="h2" className="font-display text-2xl font-semibold sm:text-3xl">{t('home.sectionTrending')}</ScrollTitle>
            <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">Where everyone's headed right now.</p>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <button type="button" onClick={() => scrollBy(-1)} className="btn-ghost !p-2.5" aria-label="Scroll left">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => scrollBy(1)} className="btn-ghost !p-2.5" aria-label="Scroll right">
              <ChevronRight size={18} />
            </button>
            <Link to="/explore" className="ms-2 text-sm font-medium text-charcoal-700 hover:underline dark:text-gold-300">
              {t('common.viewAll')}
            </Link>
          </div>
        </div>

        <div className="mt-6 px-4 sm:px-6 lg:px-8">
          {error && <ErrorState message="Couldn't load destinations. Is the backend server running?" onRetry={load} />}
          {!error && !trending && <SkeletonGrid count={3} className="mx-auto max-w-7xl lg:grid-cols-3" />}
          {!error && trending && (
            <div ref={trackRef} className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4">
              {trending.map((d, i) => (
                <div key={d._id} className="w-[80%] shrink-0 snap-start sm:w-[45%] lg:w-[30%]">
                  <DestinationCard destination={d} index={i} size="lg" />
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="mt-2 px-4 text-center sm:hidden">
          <Link to="/explore" className="text-sm font-medium text-charcoal-700 hover:underline dark:text-gold-300">
            {t('common.viewAll')}
          </Link>
        </div>
      </section>

      {/* ============ AI PLANNER FEATURE ============ */}
      <section id="plan" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl" />
          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="chip">
                <Sparkles size={13} /> The core feature
              </span>
              <ScrollTitle as="h2" className="mt-4 font-display text-2xl font-semibold sm:text-3xl">
                Planning that understands you, not just your destination
              </ScrollTitle>
              <p className="mt-3 text-charcoal-800/85 dark:text-ivory/80">
                Tell us your budget, dates, interests and who's coming. Incredible India builds a real day-by-day
                itinerary with costs, timings and local recommendations in seconds — not a copy-pasted blog post.
              </p>
              <Link to="/planner" className="btn-primary mt-6 w-fit">
                Plan my trip <ArrowRight size={16} />
              </Link>
              <div className="mt-8 grid grid-cols-1 gap-4">
                <PlannerStep icon={Search} step="01" title="Tell us your style" text="Budget, dates, interests, who's traveling." />
                <PlannerStep icon={Sparkles} step="02" title="AI builds your itinerary" text="A full day-by-day plan, generated in seconds." />
                <PlannerStep icon={Users} step="03" title="Support local along the way" text="Guides, homestays and experiences, not just chains." />
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-charcoal-800/80 dark:text-ivory/80">
                What the planner actually gives you
              </p>
              <ItineraryPreview />
            </div>
          </div>
        </div>
      </section>

      {/* ============ HIDDEN GEMS ============ */}
      <section id="book" className="bg-sage-50/50 py-16 dark:bg-sage-500/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2">
            <span className="chip w-fit !border-sage-500/30 !text-charcoal-700 dark:!text-sage-300">
              <Leaf size={13} /> {t('home.hiddenGemsTitle')}
            </span>
            <ScrollTitle as="h2" className="font-display text-2xl font-semibold sm:text-3xl">Looking for something quieter?</ScrollTitle>
            <p className="max-w-2xl text-sm text-charcoal-800/85 dark:text-ivory/80">{t('home.hiddenGemsSubtitle')}</p>
          </div>
          {!error && !hiddenGems && <SkeletonGrid count={3} className="lg:grid-cols-3" />}
          {!error && hiddenGems && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {hiddenGems.map((d, i) => (
                <DestinationCard key={d._id} destination={d} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============ TRAVEL LIKE A LOCAL ============ */}
      <section id="experience" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-2">
          <span className="chip w-fit">
            <Users size={13} /> Travel like a local
          </span>
          <ScrollTitle as="h2" className="font-display text-2xl font-semibold sm:text-3xl">
            Food tours, craft workshops, village life — not just sightseeing
          </ScrollTitle>
          <p className="max-w-2xl text-sm text-charcoal-800/85 dark:text-ivory/80">
            Hosted by local guides and families, priced fairly, and bookable straight from the experience page.
          </p>
        </div>
        {error && <ErrorState message="Couldn't load experiences." onRetry={load} />}
        {!error && !localExperiences && <SkeletonGrid count={4} className="lg:grid-cols-4" />}
        {!error && localExperiences && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {localExperiences.map((exp, i) => (
              <ExperienceCard key={exp._id} experience={exp} index={i} />
            ))}
          </div>
        )}
        <div className="mt-6 text-center">
          <Link to="/experiences" className="text-sm font-medium text-charcoal-700 hover:underline dark:text-gold-300">
            {t('common.viewAll')}
          </Link>
        </div>
      </section>

      {/* ============ TRAVEL WITH CONFIDENCE ============ */}
      <section id="safely" className="border-y border-stone bg-ivory/50 py-16 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="chip">
              <ShieldCheck size={13} /> Travel with confidence
            </span>
            <ScrollTitle as="h2" className="mt-4 font-display text-2xl font-semibold sm:text-3xl">
              Verified places, real safety information — no surprises
            </ScrollTitle>
            <p className="mt-3 text-sm text-charcoal-800/85 dark:text-ivory/80">
              We keep the claims here honest: everything below is a real, working part of the platform today.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CONFIDENCE_CARDS.map((c) => (
              <motion.div
                key={c.title}
                className="card flex flex-col p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-charcoal-800 text-gold-400 dark:bg-white/10 dark:text-gold-300">
                  <c.icon size={18} />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold">{c.title}</h3>
                <p className="mt-2 flex-1 text-sm text-charcoal-800/85 dark:text-ivory/80">{c.text}</p>
                {c.to && (
                  <Link to={c.to} className="mt-4 flex items-center gap-1 text-sm font-medium text-charcoal-700 hover:underline dark:text-gold-300">
                    {c.cta} <ArrowRight size={14} />
                  </Link>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ SMART BUDGET PLANNER TEASER ============ */}
      <section className="bg-white py-16 dark:bg-white/[0.02]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="chip">
              <Wallet size={13} /> Smart budget planner
            </span>
            <ScrollTitle as="h2" className="mt-4 font-display text-2xl font-semibold sm:text-3xl">Know your trip before you go</ScrollTitle>
            <p className="mt-3 text-charcoal-800/80 dark:text-ivory/80">
              Every AI-generated itinerary comes with a real cost breakdown — transport, stay, food, activities
              and a little cushion for shopping — not just a single guessed total.
            </p>
            <Link to="/planner" className="btn-secondary mt-6 w-fit">
              Plan with a budget <ArrowRight size={16} />
            </Link>
          </div>
          <BudgetPreviewCard />
        </div>
      </section>

      {/* ============ SUSTAINABILITY TEASER ============ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
          <div>
            <span className="chip !border-sage-500/30 !text-charcoal-700 dark:!text-sage-300">
              <Leaf size={13} /> Sustainable tourism
            </span>
            <ScrollTitle as="h2" className="mt-4 font-display text-2xl font-semibold sm:text-3xl">
              Travel better. Leave a smaller footprint.
            </ScrollTitle>
            <p className="mt-3 text-charcoal-800/80 dark:text-ivory/80">
              Every destination carries a sustainability score across environment, local economy, crowd
              management, waste and transport — so you can choose trips that are better for the places you visit.
            </p>
            <Link to="/sustainability" className="btn-secondary mt-6 w-fit">
              See sustainable picks <ArrowRight size={16} />
            </Link>
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-semibold">Bhedaghat &amp; Dhuandhar Falls</span>
              <span className="flex items-center gap-1 text-charcoal-700 dark:text-sage-300">
                <Leaf size={14} /> 84/100
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {[
                ['Environment', 82],
                ['Local economy', 78],
                ['Crowd management', 88],
                ['Waste', 80],
                ['Transport', 76],
              ].map(([label, val]) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-xs text-charcoal-800/80 dark:text-ivory/80">
                    <span>{label}</span>
                    <span>{val}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${val}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full bg-sage-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ SUPPORT LOCAL + ROADMAP ============ */}
      <section id="support-local" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <span className="chip">
              <Store size={13} /> Support local
            </span>
            <ScrollTitle as="h2" className="mt-4 font-display text-2xl font-semibold sm:text-3xl">Support local. Travel further.</ScrollTitle>
            <p className="mt-3 text-charcoal-800/80 dark:text-ivory/80">
              Local guides, homestays, artisans and transport operators get their own listings and a provider
              dashboard for inquiries and analytics — not buried under national chains.
            </p>
            <Link to="/businesses" className="btn-secondary mt-6 w-fit">
              Browse local businesses <ArrowRight size={16} />
            </Link>
          </div>
          <div className="card p-6">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Clock size={15} className="text-charcoal-700" /> Also on our roadmap
            </p>
            <p className="mt-1 text-xs text-charcoal-800/80 dark:text-ivory/80">
              Being honest about what's built vs. what's next — these aren't live yet.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {ROADMAP_ITEMS.map((item) => (
                <span
                  key={item.label}
                  className="flex items-center gap-1.5 rounded-full border border-stone bg-black/[0.02] px-3 py-1.5 text-xs text-charcoal-800/80 dark:border-white/10 dark:bg-white/5 dark:text-ivory/80"
                >
                  <item.icon size={13} className="text-charcoal-800/80 dark:text-ivory/80" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section id="memories" className="bg-ivory py-16 text-charcoal-950 dark:bg-charcoal-950 dark:text-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollTitle as="h2" className="text-center font-display text-2xl font-semibold sm:text-3xl">Real trips, real plans</ScrollTitle>
          <p className="mx-auto mt-2 max-w-lg text-center text-sm text-charcoal-800/80 dark:text-ivory/85">
            Illustrative traveler stories from the Incredible India beta.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {TESTIMONIALS.map((t2) => (
              <motion.div
                key={t2.name}
                className="rounded-card border border-stone bg-white p-6 dark:border-white/15 dark:bg-charcoal-900"
              >
                <Quote size={20} className="text-gold-400" />
                <p className="mt-3 text-sm text-charcoal-900 dark:text-ivory/90">{t2.quote}</p>
                <p className="mt-4 text-sm font-semibold">{t2.name}</p>
                <p className="text-xs text-charcoal-800/80 dark:text-ivory/80">{t2.trip}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0">
          <Scene scene="lakePalace" image={HERO_BACKDROPS[4].src} className="h-full w-full" kenBurns>
            <div className="absolute inset-0 bg-gradient-to-b from-charcoal-950/70 via-charcoal-950/80 to-charcoal-950/90" />
          </Scene>
        </div>
        <div className="relative mx-auto max-w-3xl px-4 text-center text-ivory sm:px-6 lg:px-8">
          <ScrollTitle as="h2" className="font-display text-3xl font-semibold sm:text-4xl">Your next trip is one plan away</ScrollTitle>
          <p className="mt-3 text-ivory/90">Free to plan. No generic checklists. Built for real Indian travel.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/planner" className="btn-accent">
              Plan my trip <ArrowRight size={16} />
            </Link>
            <Link to="/register" className="btn-on-dark">
              Create free account
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-6 text-xs text-ivory/85">
            <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> No spam, ever</span>
            <span className="flex items-center gap-1.5"><Wallet size={14} /> Free to plan</span>
            <span className="flex items-center gap-1.5"><MapPinned size={14} /> 20+ real destinations</span>
          </div>
        </div>
      </section>
    </div>
  );
}

function BudgetPreviewCard() {
  const rows = [
    ['Transport', 22, 'saffron'],
    ['Stay', 34, 'brand'],
    ['Food', 18, 'jade'],
    ['Activities', 16, 'saffron'],
    ['Shopping / misc.', 10, 'jade'],
  ];
  const barColor = { saffron: 'bg-gold-500', brand: 'bg-charcoal-700 dark:bg-charcoal-400', jade: 'bg-sage-500' };

  return (
    <motion.div
      className="card p-6"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-charcoal-800/80 dark:text-ivory/80">Sample 4-day trip · 2 travelers</span>
        <span className="font-display text-2xl font-semibold">₹18,500</span>
      </div>
      <div className="mt-5 space-y-3">
        {rows.map(([label, pct, color]) => (
          <div key={label}>
            <div className="mb-1 flex justify-between text-xs text-charcoal-800/80 dark:text-ivory/80">
              <span>{label}</span>
              <span>{pct}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className={`h-full rounded-full ${barColor[color]}`}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function PlannerStep({ icon: Icon, step, title, text }) {
  return (
    <motion.div
      className="flex items-start gap-4 rounded-card border border-stone bg-white/60 p-4 dark:border-white/10 dark:bg-white/5"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-charcoal-800 text-gold-400 dark:bg-white/10 dark:text-gold-300">
        <Icon size={17} />
      </div>
      <div>
        <p className="text-xs font-semibold text-charcoal-700 dark:text-gold-300">STEP {step}</p>
        <h3 className="font-display text-base font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">{text}</p>
      </div>
    </motion.div>
  );
}
