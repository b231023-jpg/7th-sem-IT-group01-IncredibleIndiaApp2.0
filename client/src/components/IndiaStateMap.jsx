import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { INDIA_MAP_VIEW_BOX, INDIA_STATE_PATHS, INDIA_MAP_ATTRIBUTION } from '../data/indiaStates';

export default function IndiaStateMap({ availableStates = [], selectedState = '', onSelect, loading = false }) {
  const { t } = useTranslation();
  const [activeState, setActiveState] = useState('');
  const available = new Set(availableStates);
  const highlighted = activeState || selectedState;

  function choose(name) {
    if (!available.has(name)) return;
    onSelect(name);
  }

  return (
    <section className="card overflow-hidden" aria-labelledby="india-map-title">
      <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center">
        <div className="relative mx-auto w-full max-w-md rounded-card bg-ivory/45 p-3 dark:bg-white/[0.03]">
          <svg
            viewBox={INDIA_MAP_VIEW_BOX}
            className="mx-auto h-[24rem] w-full sm:h-[30rem]"
            role="group"
            aria-label={t('map.accessibleLabel')}
          >
            {INDIA_STATE_PATHS.map((state) => {
              const hasDestinations = available.has(state.name);
              const isSelected = selectedState === state.name;
              return (
                <path
                  key={state.name}
                  d={state.path}
                  fillRule="evenodd"
                  role={hasDestinations ? 'button' : undefined}
                  tabIndex={hasDestinations ? 0 : undefined}
                  aria-label={hasDestinations ? t('map.exploreState', { state: state.name }) : t('map.noDestinations', { state: state.name })}
                  aria-pressed={hasDestinations ? isSelected : undefined}
                  onClick={() => choose(state.name)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      choose(state.name);
                    }
                  }}
                  onMouseEnter={() => setActiveState(state.name)}
                  onMouseLeave={() => setActiveState('')}
                  onFocus={() => setActiveState(state.name)}
                  onBlur={() => setActiveState('')}
                  className={`stroke-ivory stroke-[1.1] outline-none transition-colors duration-200 dark:stroke-charcoal-950 ${
                    hasDestinations ? 'cursor-pointer' : 'cursor-default'
                  } ${isSelected ? 'fill-charcoal-950 dark:fill-gold-400' : highlighted === state.name && hasDestinations ? 'fill-gold-500' : hasDestinations ? 'fill-gold-300 hover:fill-gold-400 dark:fill-gold-400 dark:hover:fill-gold-300' : 'fill-black/[0.07] dark:fill-white/[0.08]'}`}
                >
                  <title>{state.name}</title>
                </path>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-x-4 bottom-4 rounded-control bg-white/95 px-3 py-2 text-center text-xs font-semibold text-charcoal-950 shadow-sm backdrop-blur-sm dark:bg-charcoal-900/95 dark:text-ivory">
            {highlighted || t('map.chooseState')}
          </div>
        </div>

        <div>
          <p className="eyebrow">{t('map.eyebrow')}</p>
          <h2 id="india-map-title" className="mt-2 font-display text-3xl font-semibold">{t('map.title')}</h2>
          <p className="mt-3 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('map.description')}</p>

          <label htmlFor="map-state-select" className="mt-6 block text-xs font-semibold">{t('map.selectLabel')}</label>
          <div className="relative mt-2">
            <MapPin size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-charcoal-700 dark:text-gold-300" aria-hidden="true" />
            <select
              id="map-state-select"
              value={selectedState}
              onChange={(event) => onSelect(event.target.value)}
              disabled={loading}
              className="input ps-10"
            >
              <option value="">{t('map.allStates')}</option>
              {INDIA_STATE_PATHS.map((state) => (
                <option key={state.name} value={state.name} disabled={!available.has(state.name)}>
                  {state.name}{!available.has(state.name) ? ` — ${t('map.comingSoon')}` : ''}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-3 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">
            {loading ? t('map.loading') : t('map.availableCount', { count: availableStates.length })}
          </p>
          <p className="mt-4 text-[11px] leading-5 text-charcoal-800/80 dark:text-ivory/80">
            {t('map.disclaimer')}{' '}
            <a href={INDIA_MAP_ATTRIBUTION.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{INDIA_MAP_ATTRIBUTION.source}</a>
            {' · '}
            <a href={INDIA_MAP_ATTRIBUTION.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{INDIA_MAP_ATTRIBUTION.license}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
