import ScrollTitle from '../components/common/ScrollTitle';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Search, SlidersHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import DestinationCard from '../components/cards/DestinationCard';
import IndiaStateMap from '../components/IndiaStateMap';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import api from '../services/api';
import useAuthStore from '../store/authStore';

const BUDGETS = ['budget', 'moderate', 'premium', 'luxury'];
const SORTS = ['popularity', 'rating', 'budget-low', 'budget-high'];

export default function Explore() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [destinations, setDestinations] = useState(null);
  const [meta, setMeta] = useState({ states: [], categories: [], seasons: [] });
  const [metaError, setMetaError] = useState(false);
  const [error, setError] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { token } = useAuthStore();

  const search = params.get('search') || '';
  const state = params.get('state') || '';
  const category = params.get('category') || '';
  const season = params.get('season') || '';
  const budget = params.get('budget') || '';
  const sort = params.get('sort') || 'popularity';
  const filter = params.get('filter') || '';
  const tag = params.get('tag') || '';
  const wheelchairFriendly = params.get('wheelchairFriendly') === 'true';
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => setSearchInput(search), [search]);

  useEffect(() => {
    let active = true;
    api.get('/destinations/meta')
      .then(({ data }) => {
        if (active) setMeta(data.data);
      })
      .catch(() => {
        if (active) setMetaError(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (searchInput.trim() === search) return undefined;
    const timeout = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (searchInput.trim()) next.set('search', searchInput.trim());
      else next.delete('search');
      setParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchInput, search, params, setParams]);

  const load = useCallback(async () => {
    setError(false);
    setDestinations(null);
    try {
      const query = { sort };
      if (search) query.search = search;
      if (state) query.state = state;
      if (category) query.category = category;
      if (season) query.season = season;
      if (budget) query.budget = budget;
      if (tag) query.tag = tag;
      if (filter === 'hidden-gems') query.hiddenGems = true;
      if (filter === 'trending') query.trending = true;
      if (wheelchairFriendly) query.wheelchairFriendly = true;
      const { data } = await api.get('/destinations', { params: query });
      setDestinations(data.data);
    } catch {
      setError(true);
    }
  }, [search, state, category, season, budget, sort, filter, tag, wheelchairFriendly]);

  useEffect(() => { load(); }, [load]);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function clearAll() {
    setSearchInput('');
    setParams({ sort: 'popularity' });
  }

  async function handleSave(destination) {
    if (!token) {
      toast.error(t('details.saveLogin'));
      return;
    }
    try {
      await api.post('/saved', {
        itemType: 'destination',
        itemId: destination._id,
        itemName: destination.name,
      });
      toast.success(`${destination.name} ${t('common.saved').toLowerCase()}`);
    } catch {
      toast.error(t('details.saveError'));
    }
  }

  const activeFilters = [
    state && { key: 'state', value: state, label: state },
    category && { key: 'category', value: category, label: category },
    season && { key: 'season', value: season, label: season },
    budget && { key: 'budget', value: budget, label: t(`common.${budget}`) },
    filter && { key: 'filter', value: filter, label: filter === 'hidden-gems' ? t('catalogue.hiddenGems') : t('catalogue.trending') },
    tag && { key: 'tag', value: tag, label: tag },
    wheelchairFriendly && { key: 'wheelchairFriendly', value: '', label: t('catalogue.wheelchairFriendly') },
  ].filter(Boolean);

  return (
    <div className="min-h-[70vh]">
      <section className="border-b border-stone bg-white py-12 dark:border-white/10 dark:bg-charcoal-950 sm:py-16">
        <div className="page-shell">
          <span className="block h-px w-14 bg-gold-600 dark:bg-gold-400" aria-hidden="true" />
          <p className="eyebrow mt-5">{t('catalogue.eyebrow')}</p>
          <ScrollTitle as="h1" className="display-title mt-3 max-w-3xl">{t('catalogue.exploreTitle')}</ScrollTitle>
          <p className="editorial-copy mt-5">{t('catalogue.exploreSubtitle')}</p>
        </div>
      </section>

      <main className="page-shell -mt-7 pb-20 sm:-mt-9">
        <div className="relative z-10 mb-6">
          <IndiaStateMap
            availableStates={meta.states}
            selectedState={state}
            onSelect={(value) => updateParam('state', value)}
            loading={!meta.states.length && !metaError}
          />
        </div>
        <section className="card relative z-10 p-4 sm:p-6" aria-label={t('catalogue.filters')}>
          <form role="search" className="flex flex-col gap-3 sm:flex-row" onSubmit={(event) => event.preventDefault()}>
            <div className="relative flex-1">
              <Search size={17} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-charcoal-800/80 dark:text-ivory/80" aria-hidden="true" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={t('catalogue.searchPlaceholder')}
                aria-label={t('catalogue.searchPlaceholder')}
                className="input ps-11"
              />
            </div>
            <button type="button" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen} aria-controls="destination-filters" className="btn-secondary shrink-0">
              <SlidersHorizontal size={16} aria-hidden="true" /> {t('catalogue.filters')}
              {activeFilters.length > 0 && <span className="rounded-full bg-gold-500 px-2 py-0.5 text-xs text-charcoal-950">{activeFilters.length}</span>}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {[{ value: '', label: t('catalogue.all') }, { value: 'trending', label: t('catalogue.trending') }, { value: 'hidden-gems', label: t('catalogue.hiddenGems') }].map((option) => (
              <button key={option.value || 'all'} type="button" onClick={() => updateParam('filter', option.value)} aria-pressed={filter === option.value} className={`chip ${filter === option.value ? '!border-gold-500 !bg-gold-500 !text-charcoal-950' : ''}`}>
                {option.label}
              </button>
            ))}
            {tag && (
              <span className="chip !border-gold-400 !bg-gold-100 !text-charcoal-950">
                {tag}
                <button type="button" onClick={() => updateParam('tag', '')} aria-label={`${t('common.close')} ${tag}`}><X size={13} aria-hidden="true" /></button>
              </span>
            )}
          </div>

          {filtersOpen && (
            <div id="destination-filters" className="mt-6 grid grid-cols-1 gap-4 border-t border-stone pt-6 dark:border-white/10 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="filter-state" className="mb-1.5 block text-xs font-semibold">{t('catalogue.state')}</label>
                <select id="filter-state" value={state} onChange={(event) => updateParam('state', event.target.value)} className="input">
                  <option value="">{t('catalogue.anyState')}</option>
                  {meta.states.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="filter-category" className="mb-1.5 block text-xs font-semibold">{t('catalogue.category')}</label>
                <select id="filter-category" value={category} onChange={(event) => updateParam('category', event.target.value)} className="input">
                  <option value="">{t('catalogue.anyCategory')}</option>
                  {meta.categories.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="filter-season" className="mb-1.5 block text-xs font-semibold">{t('catalogue.season')}</label>
                <select id="filter-season" value={season} onChange={(event) => updateParam('season', event.target.value)} className="input capitalize">
                  <option value="">{t('catalogue.anySeason')}</option>
                  {meta.seasons.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="filter-budget" className="mb-1.5 block text-xs font-semibold">{t('common.budget')}</label>
                <select id="filter-budget" value={budget} onChange={(event) => updateParam('budget', event.target.value)} className="input capitalize">
                  <option value="">{t('catalogue.anyBudget')}</option>
                  {BUDGETS.map((option) => <option key={option} value={option}>{t(`common.${option}`)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="filter-sort" className="mb-1.5 block text-xs font-semibold">{t('catalogue.sortBy')}</label>
                <select id="filter-sort" value={sort} onChange={(event) => updateParam('sort', event.target.value)} className="input">
                  {SORTS.map((option) => <option key={option} value={option}>{t(`catalogue.sort${option.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')}`)}</option>)}
                </select>
              </div>
              <label className="flex cursor-pointer items-center gap-3 self-end rounded-control border border-stone p-3 text-sm dark:border-white/15 sm:col-span-2">
                <input type="checkbox" checked={wheelchairFriendly} onChange={(event) => updateParam('wheelchairFriendly', event.target.checked ? 'true' : '')} className="h-4 w-4 accent-gold-500" />
                {t('catalogue.wheelchairFriendly')}
              </label>
            </div>
          )}
          {metaError && <p className="mt-3 text-xs text-danger-700 dark:text-danger-300">{t('catalogue.filterLoadError')}</p>}

          {activeFilters.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone pt-4 dark:border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-55">{t('catalogue.activeFilters')}</span>
              {activeFilters.map((item) => (
                <button key={item.key} type="button" onClick={() => updateParam(item.key, '')} className="chip !bg-charcoal-950 !text-white dark:!bg-white dark:!text-charcoal-950">
                  {item.label}<X size={12} aria-hidden="true" />
                </button>
              ))}
              <button type="button" onClick={clearAll} className="text-xs font-semibold underline underline-offset-4">{t('catalogue.clearAll')}</button>
            </div>
          )}
        </section>

        <section className="mt-9" aria-live="polite">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold">{t('nav.explore')}</h2>
            {!error && destinations && <p className="text-sm text-charcoal-800/80 dark:text-ivory/80">{t('catalogue.resultsCount', { count: destinations.length })}</p>}
          </div>
          <div className="mt-5">
            {error && <ErrorState message={t('catalogue.loadError')} onRetry={load} />}
            {!error && !destinations && <SkeletonGrid count={9} />}
            {!error && destinations && destinations.length === 0 && <EmptyState icon={Compass} title={t('catalogue.noResultsTitle')} description={t('catalogue.noResultsDescription')} />}
            {!error && destinations && destinations.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {destinations.map((destination, index) => <DestinationCard key={destination._id} destination={destination} index={index} onSave={handleSave} />)}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
