import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Search, Calendar, Users, Wallet, Heart, Compass, Sparkles,
  ChevronLeft, ChevronRight, Save, RotateCw, Printer, MapPin, Clock, Mic, Minus, Plus, WifiOff,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import useVoiceInput from '../hooks/useVoiceInput';
import useNotifications from '../hooks/useNotifications';
import usePlannerStore from '../store/plannerStore';
import { INTERESTS, BUDGET_TIERS, TRAVEL_STYLES, formatINR } from '../utils/constants';

const AI_PROVIDER_LABELS = {
  anthropic: 'Claude',
  openai: 'GPT-4o mini',
  gemini: 'Gemini',
};

const VOICE_LOCALES = {
  en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN',
  gu: 'gu-IN', ur: 'ur-IN', kn: 'kn-IN', or: 'or-IN', ml: 'ml-IN', pa: 'pa-IN',
  as: 'as-IN', mai: 'mai-IN', kok: 'kok-IN',
};

const STEP_KEYS = [
  'stepDestination', 'stepDates', 'stepTravelers', 'stepBudget', 'stepInterests', 'stepStyle',
];

export default function Planner() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const {
    step, form, generatedTrip, isGenerating,
    setField, toggleInterest, nextStep, prevStep, goToStep, setGenerating, setGeneratedTrip, reset,
  } = usePlannerStore();

  const [destinations, setDestinations] = useState([]);
  const [destSearch, setDestSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const voiceLocale = VOICE_LOCALES[i18n.resolvedLanguage?.split('-')[0]] || i18n.resolvedLanguage || 'en';
  const { listening, supported: voiceSupported, start: startListening } = useVoiceInput(voiceLocale, setDestSearch);
  const { notify } = useNotifications();

  useEffect(() => {
    const prefId = params.get('destinationId');
    const prefName = params.get('destinationName');
    if (prefId && !form.destinationId) {
      setField('destinationId', prefId);
      setField('destinationName', prefName || '');
    }
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;
    api.get('/destinations', { params: { search: destSearch || undefined, limit: 8, sort: 'popularity' } }).then(({ data }) => {
      if (active) setDestinations(data.data);
    }).catch(() => {});
    return () => { active = false; };
  }, [destSearch]);

  async function handleGenerate() {
    setGenerating(true);
    goToStep(7);
    try {
      const { data } = await api.post('/ai/plan-trip', {
        destinationId: form.destinationId || undefined,
        destinationName: form.destinationName || undefined,
        days: form.days,
        budgetTier: form.budgetTier,
        interests: form.interests,
        travelers: form.travelers,
        travelStyle: form.travelStyle,
      });
      setGeneratedTrip(data.data);
      localStorage.setItem('incredible-india:last-trip', JSON.stringify({ savedAt: new Date().toISOString(), trip: data.data }));
    } catch (err) {
      const cached = localStorage.getItem('incredible-india:last-trip');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.trip?.destinationId === form.destinationId) {
            setGeneratedTrip(parsed.trip);
            toast(t('planner.offlineItinerary'));
            return;
          }
        } catch {}
      }
      toast.error(err.response?.data?.message || t('planner.generationError'));
      goToStep(1);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveTrip() {
    if (!token) {
      toast.error(t('planner.saveLogin'));
      navigate('/login', { state: { from: '/planner' } });
      return;
    }
    setSaving(true);
    try {
      await api.post('/trips', {
        destination: generatedTrip.destinationId,
        destinationName: generatedTrip.destinationName,
        title: generatedTrip.title,
        travelers: generatedTrip.travelers,
        budgetTier: generatedTrip.budgetTier,
        estimatedTotalCostINR: generatedTrip.estimatedTotalCostINR,
        interests: generatedTrip.interests,
        travelStyle: generatedTrip.travelStyle,
        itinerary: generatedTrip.itinerary,
        safetyNotes: generatedTrip.safetyNotes,
        startDate: form.startDate || undefined,
      });
      toast.success(t('planner.saveSuccess'));
      notify(t('common.appName'), { body: t('planner.tripSavedNotification', { destination: generatedTrip.destinationName }) });
      navigate('/my-trips');
    } catch {
      toast.error(t('planner.saveError'));
    } finally {
      setSaving(false);
    }
  }

  function openOfflineTrip() {
    try {
      const cached = JSON.parse(localStorage.getItem('incredible-india:last-trip'));
      setGeneratedTrip(cached.trip);
      goToStep(7);
    } catch {}
  }

  const canProceed = {
    1: !!form.destinationId,
    2: form.days >= 1,
    3: form.travelers >= 1,
    4: !!form.budgetTier,
    5: form.interests.length > 0,
    6: !!form.travelStyle,
  };
  const hasOfflineTrip = typeof navigator !== 'undefined' && !navigator.onLine && localStorage.getItem('incredible-india:last-trip');

  return (
    <div>
      <section className="border-b border-stone bg-white py-12 dark:border-white/10 dark:bg-charcoal-950 sm:py-16">
        <div className="page-shell">
          <span className="block h-px w-14 bg-gold-600 dark:bg-gold-400" aria-hidden="true" />
          <p className="eyebrow mt-5">{t('planner.eyebrow')}</p>
          <ScrollTitle as="h1" className="display-title mt-3 max-w-3xl">{t('planner.heading')}</ScrollTitle>
          <p className="editorial-copy mt-4 max-w-2xl">{t('planner.subtitle')}</p>
        </div>
      </section>

      <main className="page-shell py-10 sm:py-14">
        {step <= 6 && hasOfflineTrip && (
          <button type="button" onClick={openOfflineTrip} className="mb-6 flex w-full items-center gap-3 rounded-card border border-gold-400/30 bg-gold-50 p-4 text-start text-sm text-charcoal-900 dark:bg-gold-500/10 dark:text-ivory">
            <WifiOff size={18} className="shrink-0 text-charcoal-700 dark:text-gold-300" aria-hidden="true" />
            <span><strong>{t('planner.offlineTitle')}:</strong> {t('planner.offlineBody')}</span>
          </button>
        )}

        {step <= 6 && (
          <nav aria-label={t('planner.title')} className="mb-8 grid grid-cols-6 gap-2">
            {STEP_KEYS.map((key, index) => (
              <div key={key} className="flex flex-col gap-2" aria-current={index + 1 === step ? 'step' : undefined}>
                <div className={`h-1 w-full ${index + 1 <= step ? 'bg-gold-500' : 'bg-black/10 dark:bg-white/15'}`} />
                <span className={`hidden text-[11px] sm:block ${index + 1 === step ? 'font-semibold text-charcoal-950 dark:text-ivory' : 'text-charcoal-800/80 dark:text-ivory/80'}`}>
                  {t(`planner.${key}`)}
                </span>
              </div>
            ))}
          </nav>
        )}

        <div className={step <= 6 ? 'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]' : ''}>
          <section className="rounded-card border border-stone bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-8" aria-live="polite">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <StepWrapper key="1">
                  <h2 className="font-display text-2xl font-semibold">{t('planner.destinationQuestion')}</h2>
                  <div className="relative mt-5">
                    <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-charcoal-800/80 dark:text-ivory/80" aria-hidden="true" />
                    <input
                      value={destSearch}
                      onChange={(event) => setDestSearch(event.target.value)}
                      placeholder={listening ? t('planner.listening') : t('planner.searchPlaceholder')}
                      className={`input !ps-9 ${voiceSupported ? '!pe-11' : ''}`}
                    />
                    {voiceSupported && (
                      <button type="button" onClick={startListening} aria-label={t('planner.voiceSearch')} title={t('planner.voiceSearch')} className={`absolute end-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-control ${listening ? 'bg-sage-300 text-charcoal-950' : 'text-charcoal-800/80 hover:bg-black/5 dark:text-ivory/80 dark:hover:bg-white/10'}`}><Mic size={15} /></button>
                    )}
                  </div>
                  <div className="mt-4 grid max-h-80 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                    {destinations.map((destination) => (
                      <button
                        key={destination._id}
                        type="button"
                        aria-pressed={form.destinationId === destination._id}
                        onClick={() => {
                          setField('destinationId', destination._id);
                          setField('destinationName', destination.name);
                        }}
                        className={`flex items-center justify-between gap-3 rounded-control border px-4 py-3 text-start text-sm transition-colors ${
                          form.destinationId === destination._id
                            ? 'border-sage-600 bg-sage-50 dark:bg-sage-500/15'
                            : 'border-stone hover:border-black/25 dark:border-white/10 dark:hover:border-white/25'
                        }`}
                      >
                        <span>
                          <span className="font-medium">{destination.name}</span>
                          <span className="block text-xs text-charcoal-800/80 dark:text-ivory/80">{destination.state}</span>
                        </span>
                        {destination.isHiddenGem && <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-charcoal-700 dark:text-gold-300">{t('common.hiddenGem')}</span>}
                      </button>
                    ))}
                  </div>
                </StepWrapper>
              )}

              {step === 2 && (
                <StepWrapper key="2">
                  <h2 className="font-display text-2xl font-semibold">{t('planner.datesQuestion')}</h2>
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="trip-start-date" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium"><Calendar size={14} aria-hidden="true" /> {t('planner.startDate')}</label>
                      <input id="trip-start-date" type="date" value={form.startDate} onChange={(event) => setField('startDate', event.target.value)} className="input" />
                    </div>
                    <div>
                      <label htmlFor="trip-days" className="mb-1.5 block text-sm font-medium">{t('planner.days')}</label>
                      <input id="trip-days" type="number" min={1} max={21} value={form.days} onChange={(event) => setField('days', Math.max(1, Math.min(21, Number(event.target.value))))} className="input" />
                    </div>
                  </div>
                </StepWrapper>
              )}

              {step === 3 && (
                <StepWrapper key="3">
                  <h2 className="font-display text-2xl font-semibold">{t('planner.travelersQuestion')}</h2>
                  <p className="mb-4 mt-5 flex items-center gap-1.5 text-sm font-medium"><Users size={14} aria-hidden="true" /> {t('planner.travelers')}</p>
                  <div className="inline-flex items-center gap-5 rounded-card border border-stone p-3 dark:border-white/10">
                    <button type="button" onClick={() => setField('travelers', Math.max(1, form.travelers - 1))} disabled={form.travelers <= 1} aria-label={t('planner.decreaseTravelers')} className="btn-secondary !h-9 !w-9 !p-0"><Minus size={16} /></button>
                    <span className="min-w-8 text-center font-display text-3xl font-semibold" aria-live="polite">{form.travelers}</span>
                    <button type="button" onClick={() => setField('travelers', Math.min(20, form.travelers + 1))} disabled={form.travelers >= 20} aria-label={t('planner.increaseTravelers')} className="btn-secondary !h-9 !w-9 !p-0"><Plus size={16} /></button>
                  </div>
                </StepWrapper>
              )}

              {step === 4 && (
                <StepWrapper key="4">
                  <h2 className="font-display text-2xl font-semibold">{t('planner.budgetQuestion')}</h2>
                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {BUDGET_TIERS.map((tier) => (
                      <button
                        key={tier.value}
                        type="button"
                        aria-pressed={form.budgetTier === tier.value}
                        onClick={() => setField('budgetTier', tier.value)}
                        className={`rounded-control border p-4 text-start transition-colors ${
                          form.budgetTier === tier.value
                            ? 'border-sage-600 bg-sage-50 dark:bg-sage-500/15'
                            : 'border-stone hover:border-black/25 dark:border-white/10 dark:hover:border-white/25'
                        }`}
                      >
                        <p className="flex items-center gap-1.5 font-semibold"><Wallet size={14} aria-hidden="true" /> {t(`planner.budgetTiers.${tier.value}.label`)}</p>
                        <p className="mt-1 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">{t(`planner.budgetTiers.${tier.value}.hint`)}</p>
                      </button>
                    ))}
                  </div>
                </StepWrapper>
              )}

              {step === 5 && (
                <StepWrapper key="5">
                  <h2 className="font-display text-2xl font-semibold">{t('planner.interestsQuestion')}</h2>
                  <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('planner.interestsHint')}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {INTERESTS.map((interest) => {
                      const active = form.interests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleInterest(interest)}
                          className={`flex items-center gap-1.5 rounded-control border px-4 py-2 text-sm transition-colors ${
                            active
                              ? 'border-charcoal-950 bg-charcoal-950 text-white dark:border-ivory dark:bg-white dark:text-charcoal-950'
                              : 'border-stone text-charcoal-800/80 hover:border-black/25 dark:border-white/10 dark:text-ivory/75 dark:hover:border-white/25'
                          }`}
                        >
                          {active && <Heart size={12} fill="currentColor" aria-hidden="true" />} {t(`interests.${interest}`)}
                        </button>
                      );
                    })}
                  </div>
                </StepWrapper>
              )}

              {step === 6 && (
                <StepWrapper key="6">
                  <h2 className="font-display text-2xl font-semibold">{t('planner.styleQuestion')}</h2>
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {TRAVEL_STYLES.map((style) => (
                      <button
                        key={style.value}
                        type="button"
                        aria-pressed={form.travelStyle === style.value}
                        onClick={() => setField('travelStyle', style.value)}
                        className={`rounded-control border p-4 text-center text-sm font-medium transition-colors ${
                          form.travelStyle === style.value
                            ? 'border-sage-600 bg-sage-50 dark:bg-sage-500/15'
                            : 'border-stone hover:border-black/25 dark:border-white/10 dark:hover:border-white/25'
                        }`}
                      >
                        {t(`planner.travelStyles.${style.value}`)}
                      </button>
                    ))}
                  </div>
                </StepWrapper>
              )}

              {step === 7 && (
                <StepWrapper key="7">
                  {isGenerating || !generatedTrip ? <GeneratingScreen /> : (
                    <GeneratedItinerary
                      trip={generatedTrip}
                      onSave={handleSaveTrip}
                      onRegenerate={handleGenerate}
                      onNewTrip={reset}
                      saving={saving}
                    />
                  )}
                </StepWrapper>
              )}
            </AnimatePresence>
          </section>

          {step <= 6 && <PlannerSummary form={form} />}
        </div>

        {step <= 6 && (
          <div className="mt-6 flex items-center justify-between">
            <button type="button" onClick={prevStep} disabled={step === 1} className="btn-ghost disabled:opacity-30">
              <ChevronLeft size={16} className="rtl:rotate-180" /> {t('planner.back')}
            </button>
            {step < 6 ? (
              <button type="button" onClick={nextStep} disabled={!canProceed[step]} className="btn-primary">
                {t('planner.next')} <ChevronRight size={16} className="rtl:rotate-180" />
              </button>
            ) : (
              <button type="button" onClick={handleGenerate} disabled={!canProceed[6]} className="btn-primary">
                <Sparkles size={16} /> {t('planner.generate')}
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function StepWrapper({ children }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, x: -16 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}

function PlannerSummary({ form }) {
  const { t, i18n } = useTranslation();
  const rows = [
    { label: t('planner.summaryDestination'), value: form.destinationName },
    { label: t('planner.summaryDates'), value: form.startDate ? `${new Intl.DateTimeFormat(i18n.resolvedLanguage, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${form.startDate}T12:00:00`))} · ${t('planner.daysCount', { count: form.days })}` : t('planner.daysCount', { count: form.days }) },
    { label: t('planner.summaryTravelers'), value: t('trips.travelers', { count: form.travelers }) },
    { label: t('planner.summaryBudget'), value: form.budgetTier ? t(`planner.budgetTiers.${form.budgetTier}.label`) : '' },
    { label: t('planner.summaryInterests'), value: form.interests.map((interest) => t(`interests.${interest}`)).join(', ') },
    { label: t('planner.summaryStyle'), value: form.travelStyle ? t(`planner.travelStyles.${form.travelStyle}`) : '' },
  ];
  return (
    <aside className="h-fit rounded-card bg-ivory p-5 dark:bg-white/[0.06]">
      <h2 className="font-display text-lg font-semibold">{t('planner.summaryTitle')}</h2>
      <dl className="mt-4 space-y-4">
        {rows.map((row) => row.value ? (
          <div key={row.label}>
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-800/80 dark:text-ivory/80">{row.label}</dt>
            <dd className="mt-1 text-sm font-medium">{row.value}</dd>
          </div>
        ) : null)}
      </dl>
      {rows.every((row) => !row.value) && <p className="text-sm text-charcoal-800/80 dark:text-ivory/80">{t('planner.summaryEmpty')}</p>}
    </aside>
  );
}

function GeneratingScreen() {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center" role="status">
      <motion.div
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-charcoal-950 text-gold-300 dark:bg-white dark:text-charcoal-950"
      >
        <Compass size={28} />
      </motion.div>
      <h2 className="font-display text-2xl font-semibold">{t('planner.generatingTitle')}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('planner.generatingBody')}</p>
    </div>
  );
}

function GeneratedItinerary({ trip, onSave, onRegenerate, onNewTrip, saving }) {
  const { t } = useTranslation();
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} id="itinerary-print-area">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal-700 dark:text-sage-300"><Sparkles size={13} /> {t('planner.personalized')}</span>
          <p className="mt-2 text-xs text-charcoal-800/80 dark:text-ivory/80">
            {trip.generatedBy && trip.generatedBy !== 'local-engine'
              ? t('planner.generatedBy', { provider: AI_PROVIDER_LABELS[trip.generatedBy] || t('planner.generatedByUnknown') })
              : t('planner.planningEngine')}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold">{trip.title}</h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-charcoal-800/80 dark:text-ivory/80">
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {trip.destinationName}</span>
            <span aria-hidden="true">·</span>
            <span>{t('planner.daysCount', { count: trip.itinerary.length })}</span>
            <span aria-hidden="true">·</span>
            <span>{formatINR(trip.estimatedTotalCostINR)} {t('planner.estimated')}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" onClick={onSave} disabled={saving} className="btn-primary !py-2 text-sm"><Save size={14} /> {t('planner.saveTrip')}</button>
          <button type="button" onClick={onRegenerate} className="btn-secondary !py-2 text-sm"><RotateCw size={14} /> {t('planner.regenerate')}</button>
          <button type="button" onClick={() => window.print()} className="btn-ghost !py-2 text-sm"><Printer size={14} /> {t('planner.exportPdf')}</button>
        </div>
      </div>

      <div className="mt-7 space-y-4">
        {trip.itinerary.map((day) => (
          <article key={day.day} className="rounded-card border border-stone p-4 dark:border-white/10 sm:p-5">
            <h3 className="font-display text-xl font-semibold">{t('itinerary.day', { day: day.day })}</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {['morning', 'afternoon', 'evening'].map((slot) => (
                <div key={slot} className="rounded-control bg-white p-4 dark:bg-white/[0.06]">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal-700 dark:text-sage-300"><Clock size={12} /> {t(`itinerary.${slot}`)}</p>
                  <p className="mt-2 text-sm font-semibold">{day[slot].title}</p>
                  <p className="mt-1 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">{day[slot].description}</p>
                  <p className="mt-2 text-xs font-medium">{formatINR(day[slot].cost)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-charcoal-800/80 dark:text-ivory/80">
              <span>{t('planner.suggestedStay')}: {day.suggestedHotel}</span>
              <span>~{t('planner.distance', { distance: day.estimatedDistanceKm })}</span>
            </div>
            {day.localTip && <p className="mt-3 rounded-control bg-sage-50 p-3 text-xs leading-5 text-charcoal-800 dark:bg-sage-500/10 dark:text-sage-200">{t('planner.localTip')}: {day.localTip}</p>}
          </article>
        ))}
      </div>

      <button type="button" onClick={onNewTrip} className="btn-ghost mt-6 print:hidden"><RotateCw size={15} /> {t('planner.planAnother')}</button>
    </motion.div>
  );
}
