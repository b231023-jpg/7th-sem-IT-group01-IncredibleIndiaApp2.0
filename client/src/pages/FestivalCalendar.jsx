import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  Info,
  MapPin,
  SlidersHorizontal,
} from 'lucide-react';
import api from '../services/api';
import CatalogueIntro from '../components/common/CatalogueIntro';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { SkeletonLine } from '../components/common/Skeleton';

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const currentMonth = new Date().toISOString().slice(0, 7);

function monthDetails(month) {
  const [year, monthNumber] = month.split('-').map(Number);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1));
  const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const offset = (start.getUTCDay() + 6) % 7;
  return { year, monthNumber, days, offset };
}

export default function FestivalCalendar() {
  const { t, i18n } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState({ states: [], months: [], totalEvents: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [metaError, setMetaError] = useState(false);

  const requestedMonth = params.get('month') || currentMonth;
  const month = MONTH_PATTERN.test(requestedMonth) ? requestedMonth : currentMonth;
  const state = params.get('state') || '';
  const status = params.get('status') || '';
  const requestedDay = params.get('day') || '';
  const selectedDay = DAY_PATTERN.test(requestedDay) && requestedDay.startsWith(`${month}-`) ? requestedDay : '';
  const locale = i18n.resolvedLanguage || 'en';

  const updateParams = useCallback((changes) => {
    if (['month', 'state', 'status'].some((key) => key in changes)) setLoading(true);
    setParams((current) => {
      const next = new URLSearchParams(current);
      Object.entries(changes).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      return next;
    });
  }, [setParams]);

  useEffect(() => {
    let active = true;
    api.get('/events/meta').then(({ data }) => {
      if (!active) return;
      setMeta(data.data);
      setMetaError(false);
    }).catch(() => {
      if (active) setMetaError(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    api.get('/events', { params: { month, state, status } }).then(({ data }) => {
      if (!active) return;
      setEvents(data.data);
      setError(false);
    }).catch(() => {
      if (active) setError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [month, state, status]);

  const { year, monthNumber, days, offset } = useMemo(() => monthDetails(month), [month]);
  const monthDate = new Date(Date.UTC(year, monthNumber - 1, 1));
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(monthDate);
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat(locale, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }), [locale]);
  const weekdayLabels = useMemo(() => Array.from({ length: 7 }, (_, index) => (
    new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
      .format(new Date(Date.UTC(2024, 0, 1 + index)))
  )), [locale]);

  const visibleEvents = selectedDay
    ? events.filter((event) => selectedDay >= event.startDate.slice(0, 10) && selectedDay <= event.endDate.slice(0, 10))
    : events;

  function shiftMonth(direction) {
    const next = new Date(Date.UTC(year, monthNumber - 1 + direction, 1));
    updateParams({ month: next.toISOString().slice(0, 7), day: '' });
  }

  function clearFilters() {
    updateParams({ month: currentMonth, state: '', status: '', day: '' });
  }

  function eventsOnDay(day) {
    const key = `${month}-${String(day).padStart(2, '0')}`;
    return events.filter((event) => key >= event.startDate.slice(0, 10) && key <= event.endDate.slice(0, 10));
  }

  const monthOptions = [...new Set([...meta.months, currentMonth])].sort();
  const canGoPrevious = month > monthOptions[0];
  const canGoNext = month < monthOptions[monthOptions.length - 1];

  return (
    <div>
      <CatalogueIntro eyebrow={t('events.eyebrow')} title={t('events.title')} subtitle={t('events.subtitle')} />
      <main className="page-shell py-10 sm:py-14">
        <div className="mb-6 flex items-start gap-3 rounded-card border border-brass-400/30 bg-brass-50 p-5 text-sm leading-6 dark:bg-brass-500/10">
          <Info size={19} className="mt-0.5 shrink-0 text-brass-700 dark:text-brass-300" aria-hidden="true" />
          <p>{t('events.dateNote')}</p>
        </div>

        <section className="card p-4 sm:p-6" aria-label={t('events.statusFilter')}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><CalendarDays size={16} aria-hidden="true" />{t('events.chooseMonth')}</span>
              <select value={month} onChange={(event) => updateParams({ month: event.target.value, day: '' })} className="input">
                {monthOptions.map((value) => (
                  <option key={value} value={value}>
                    {new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}-01T00:00:00Z`))}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><MapPin size={16} aria-hidden="true" />{t('events.stateFilter')}</span>
              <select value={state} onChange={(event) => updateParams({ state: event.target.value, day: '' })} className="input">
                <option value="">{t('events.allStates')}</option>
                {meta.states.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16} aria-hidden="true" />{t('events.statusFilter')}</span>
              <select value={status} onChange={(event) => updateParams({ status: event.target.value, day: '' })} className="input">
                <option value="">{t('events.allStatuses')}</option>
                <option value="confirmed">{t('events.confirmed')}</option>
                <option value="estimated">{t('events.estimated')}</option>
              </select>
            </label>
            <button type="button" onClick={clearFilters} className="btn-secondary min-h-[44px]">{t('events.clearFilters')}</button>
          </div>
          {metaError && <p className="mt-3 text-sm text-danger-700 dark:text-danger-300">{t('events.filterLoadError')}</p>}
        </section>

        <section className="mt-8 overflow-hidden rounded-card border border-black/[0.07] bg-white dark:border-white/10 dark:bg-white/[0.04]" aria-label={t('events.calendarLabel', { month: monthLabel })}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] p-4 dark:border-white/10 sm:p-5">
            <h2 className="font-display text-2xl font-semibold">{monthLabel}</h2>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => shiftMonth(-1)} disabled={!canGoPrevious} aria-label={t('events.previousMonth')} className="btn-secondary !min-h-[44px] !px-3 disabled:opacity-40">
                <ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => shiftMonth(1)} disabled={!canGoNext} aria-label={t('events.nextMonth')} className="btn-secondary !min-h-[44px] !px-3 disabled:opacity-40">
                <ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-black/[0.07] bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.02]">
            {weekdayLabels.map((label) => <div key={label} className="px-1 py-3 text-center text-xs font-semibold uppercase tracking-wide opacity-55">{label}</div>)}
          </div>
          <div className="grid grid-cols-7">
            {Array.from({ length: offset }, (_, index) => <div key={`empty-${index}`} className="min-h-16 border-b border-e border-black/[0.05] bg-black/[0.015] dark:border-white/[0.07] dark:bg-white/[0.015]" />)}
            {Array.from({ length: days }, (_, index) => {
              const day = index + 1;
              const dayKey = `${month}-${String(day).padStart(2, '0')}`;
              const dayEvents = eventsOnDay(day);
              const isSelected = selectedDay === dayKey;
              if (!dayEvents.length) {
                return (
                  <div key={dayKey} className="min-h-16 border-b border-e border-black/[0.05] p-2 text-sm opacity-45 last:border-e-0 dark:border-white/[0.07] sm:min-h-24 sm:p-3">
                    <span>{day}</span>
                  </div>
                );
              }
              return (
                <button
                  key={dayKey}
                  type="button"
                  onClick={() => updateParams({ day: isSelected ? '' : dayKey })}
                  aria-pressed={isSelected}
                  aria-label={t('events.dayWithEvents', { date: dateFormatter.format(new Date(`${dayKey}T00:00:00Z`)), count: dayEvents.length })}
                  className={`min-h-16 border-b border-e border-black/[0.07] p-2 text-start transition-colors hover:bg-brass-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass-600 dark:border-white/10 dark:hover:bg-brass-500/10 sm:min-h-24 sm:p-3 ${isSelected ? 'bg-brass-100 ring-1 ring-inset ring-brass-500 dark:bg-brass-500/15' : ''}`}
                >
                  <span className="text-sm font-semibold">{day}</span>
                  <span className="mt-2 flex flex-wrap gap-1" aria-hidden="true">
                    {dayEvents.slice(0, 3).map((event) => <span key={event._id} className={`h-1.5 w-1.5 rounded-full ${event.dateStatus === 'confirmed' ? 'bg-sage-600' : 'bg-brass-500'}`} />)}
                  </span>
                  <span className="mt-1 hidden truncate text-[11px] font-medium leading-4 lg:block">{dayEvents[0].name}</span>
                  {dayEvents.length > 1 && <span className="mt-0.5 hidden text-[10px] opacity-60 lg:block">+{dayEvents.length - 1}</span>}
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div aria-live="polite">
            <h2 className="font-display text-2xl font-semibold">
              {selectedDay
                ? t('events.dayResults', { count: visibleEvents.length, date: dateFormatter.format(new Date(`${selectedDay}T00:00:00Z`)) })
                : t('events.monthResults', { count: visibleEvents.length })}
            </h2>
            {meta.totalEvents > 0 && <p className="mt-1 text-sm opacity-60">{t('events.metaSummary', { count: meta.totalEvents, months: meta.months.length })}</p>}
          </div>
          {selectedDay && <button type="button" onClick={() => updateParams({ day: '' })} className="btn-secondary">{t('events.clearDay')}</button>}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            {loading ? (
              <div className="space-y-4"><SkeletonLine className="h-44 w-full" /><SkeletonLine className="h-44 w-full" /></div>
            ) : error ? (
              <ErrorState message={t('events.loadError')} />
            ) : visibleEvents.length === 0 ? (
              <EmptyState title={t('events.emptyTitle')} description={t('events.emptyBody')} action={<button type="button" onClick={clearFilters} className="btn-primary">{t('events.clearFilters')}</button>} />
            ) : (
              <ul className="space-y-4">
                {visibleEvents.map((event) => (
                  <li key={event._id} className="card p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-700 dark:text-brass-300">{event.state} · {event.city}</p>
                        <h3 className="mt-2 font-display text-2xl font-semibold">{event.name}</h3>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${event.dateStatus === 'confirmed' ? 'bg-sage-100 text-sage-800 dark:bg-sage-500/15 dark:text-sage-200' : 'bg-brass-100 text-brass-800 dark:bg-brass-500/15 dark:text-brass-200'}`}>
                        {event.dateStatus === 'confirmed' ? <CheckCircle2 size={13} aria-hidden="true" /> : <Clock3 size={13} aria-hidden="true" />}
                        {t(`events.${event.dateStatus}`)}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold">{dateFormatter.format(new Date(event.startDate))}{event.endDate.slice(0, 10) !== event.startDate.slice(0, 10) ? ` – ${dateFormatter.format(new Date(event.endDate))}` : ''}</p>
                    {event.venue && <p className="mt-1 flex items-center gap-2 text-sm opacity-65"><MapPin size={14} aria-hidden="true" />{event.venue}</p>}
                    <p className="editorial-copy mt-4 !max-w-none text-sm">{event.description}</p>
                    <p className="mt-3 text-xs leading-5 opacity-60">{event.sourceNote}</p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] pt-4 text-xs dark:border-white/10">
                      <span className="opacity-60">{t('events.verified', { date: dateFormatter.format(new Date(event.lastVerifiedAt)) })}</span>
                      <a href={event.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brass-700 hover:underline dark:text-brass-300">
                        {t('events.viewSource')}<ExternalLink size={13} aria-hidden="true" />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <section className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold"><CheckCircle2 size={18} className="text-sage-600" aria-hidden="true" />{t('events.confirmed')}</h2>
              <p className="mt-2 text-sm leading-6 opacity-70">{t('events.confirmedExplanation')}</p>
            </section>
            <section className="card p-5">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold"><Clock3 size={18} className="text-brass-700" aria-hidden="true" />{t('events.estimated')}</h2>
              <p className="mt-2 text-sm leading-6 opacity-70">{t('events.estimatedExplanation')}</p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
