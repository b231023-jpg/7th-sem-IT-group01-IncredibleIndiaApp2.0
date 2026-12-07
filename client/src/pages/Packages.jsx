import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass, SlidersHorizontal, X } from 'lucide-react';
import api from '../services/api';
import PackageCard from '../components/cards/PackageCard';
import CatalogueIntro from '../components/common/CatalogueIntro';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

const PRICE_BANDS = [
  { value: 'under-25000', labelKey: 'packages.priceUnder25' },
  { value: '25000-40000', labelKey: 'packages.price25to40' },
  { value: 'above-40000', labelKey: 'packages.priceAbove40' },
];

const DURATION_BANDS = [
  { value: 'short', labelKey: 'packages.durationShort' },
  { value: 'medium', labelKey: 'packages.durationMedium' },
  { value: 'long', labelKey: 'packages.durationLong' },
];

function priceQuery(band) {
  if (band === 'under-25000') return { maxPrice: 25000 };
  if (band === '25000-40000') return { minPrice: 25000, maxPrice: 40000 };
  if (band === 'above-40000') return { minPrice: 40000 };
  return {};
}

function durationQuery(band) {
  if (band === 'short') return { maxDuration: 4 };
  if (band === 'medium') return { minDuration: 5, maxDuration: 6 };
  if (band === 'long') return { minDuration: 7 };
  return {};
}

export default function Packages() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [packages, setPackages] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [error, setError] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const destination = params.get('destination') || '';
  const price = params.get('price') || '';
  const duration = params.get('duration') || '';
  const sort = params.get('sort') || 'recommended';

  const load = useCallback(async () => {
    setError(false);
    setPackages(null);
    try {
      const { data } = await api.get('/packages', {
        params: {
          destination: destination || undefined,
          sort,
          ...priceQuery(price),
          ...durationQuery(duration),
        },
      });
      setPackages(data.data);
    } catch {
      setError(true);
    }
  }, [destination, price, duration, sort]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    api.get('/destinations', { params: { limit: 100 } })
      .then(({ data }) => setDestinations(data.data))
      .catch(() => setDestinations([]));
  }, []);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  const activeFilters = [
    destination && { key: 'destination', label: destinations.find((item) => item._id === destination)?.name || destination },
    price && { key: 'price', label: t(PRICE_BANDS.find((band) => band.value === price)?.labelKey || 'packages.price') },
    duration && { key: 'duration', label: t(DURATION_BANDS.find((band) => band.value === duration)?.labelKey || 'packages.duration') },
  ].filter(Boolean);

  return (
    <div className="min-h-[70vh]">
      <CatalogueIntro eyebrow={t('packages.eyebrow')} title={t('packages.title')} subtitle={t('packages.subtitle')} />
      <main className="page-shell py-10 sm:py-14">
        <section aria-label={t('packages.filters')}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-charcoal-800/80 dark:text-ivory/80">
              {packages ? t('packages.results', { count: packages.length }) : t('common.loading')}
            </p>
            <button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} aria-controls="package-filters" className="btn-secondary">
              <SlidersHorizontal size={16} aria-hidden="true" /> {t('packages.filters')}
              {activeFilters.length > 0 && <span className="rounded-full bg-gold-500 px-2 py-0.5 text-xs text-charcoal-950">{activeFilters.length}</span>}
            </button>
          </div>

          {filtersOpen && (
            <div id="package-filters" className="mt-4 grid grid-cols-1 gap-4 border-t border-stone pt-6 dark:border-white/10 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold">{t('packages.destination')}</span>
                <select value={destination} onChange={(event) => updateParam('destination', event.target.value)} className="input">
                  <option value="">{t('packages.anyDestination')}</option>
                  {destinations.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold">{t('packages.price')}</span>
                <select value={price} onChange={(event) => updateParam('price', event.target.value)} className="input">
                  <option value="">{t('packages.anyPrice')}</option>
                  {PRICE_BANDS.map((band) => <option key={band.value} value={band.value}>{t(band.labelKey)}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold">{t('packages.duration')}</span>
                <select value={duration} onChange={(event) => updateParam('duration', event.target.value)} className="input">
                  <option value="">{t('packages.anyDuration')}</option>
                  {DURATION_BANDS.map((band) => <option key={band.value} value={band.value}>{t(band.labelKey)}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold">{t('packages.sortBy')}</span>
                <select value={sort} onChange={(event) => updateParam('sort', event.target.value)} className="input">
                  <option value="recommended">{t('packages.sortRecommended')}</option>
                  <option value="price-low">{t('packages.sortPriceLow')}</option>
                  <option value="price-high">{t('packages.sortPriceHigh')}</option>
                  <option value="duration">{t('packages.sortDuration')}</option>
                  <option value="newest">{t('packages.sortNewest')}</option>
                </select>
              </label>
            </div>
          )}

          {activeFilters.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone pt-4 dark:border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-55">{t('packages.activeFilters')}</span>
              {activeFilters.map((filter) => (
                <button key={filter.key} type="button" onClick={() => updateParam(filter.key, '')} className="chip !bg-charcoal-950 !text-white dark:!bg-white dark:!text-charcoal-950">
                  {filter.label}<X size={12} aria-hidden="true" />
                </button>
              ))}
              <button type="button" onClick={() => setParams({}, { replace: true })} className="text-xs font-semibold underline underline-offset-4">
                {t('packages.clearAll')}
              </button>
            </div>
          )}
        </section>

        <section className="mt-8" aria-live="polite">
          {error && <ErrorState message={t('packages.loadError')} onRetry={load} />}
          {!error && !packages && <SkeletonGrid count={6} />}
          {!error && packages && packages.length === 0 && (
            <EmptyState icon={Compass} title={t('packages.emptyTitle')} description={t('packages.emptyBody')} />
          )}
          {!error && packages && packages.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, index) => <PackageCard key={pkg._id} pkg={pkg} index={index} />)}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
