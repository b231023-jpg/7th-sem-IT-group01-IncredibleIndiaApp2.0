import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import ExperienceCard from '../components/cards/ExperienceCard';
import CatalogueIntro from '../components/common/CatalogueIntro';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { EXPERIENCE_CATEGORIES } from '../utils/constants';

export default function Experiences() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [experiences, setExperiences] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [error, setError] = useState(false);
  const destination = params.get('destination') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || '';

  const load = useCallback(async () => {
    setError(false);
    setExperiences(null);
    try {
      const query = {};
      if (destination) query.destination = destination;
      if (category) query.category = category;
      if (sort) query.sort = sort;
      const { data } = await api.get('/experiences', { params: query });
      setExperiences(data.data);
    } catch {
      setError(true);
    }
  }, [destination, category, sort]);

  useEffect(() => {
    let active = true;
    api.get('/experiences/meta')
      .then(({ data }) => { if (active) setDestinations(data.data.destinations); })
      .catch(() => { if (active) setDestinations([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => { load(); }, [load]);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  return (
    <div className="min-h-[70vh]">
      <CatalogueIntro eyebrow={t('nav.experiences')} title={t('catalogue.experiencesTitle')} subtitle={t('catalogue.experiencesSubtitle')} />
      <main className="page-shell py-10 sm:py-14">
        <section className="card p-4 sm:p-6" aria-label={t('catalogue.filters')}>
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16} aria-hidden="true" /> {t('catalogue.category')}</div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => updateParam('category', '')} aria-pressed={!category} className={`chip ${!category ? '!border-gold-500 !bg-gold-500 !text-charcoal-950' : ''}`}>{t('catalogue.all')}</button>
                {EXPERIENCE_CATEGORIES.map((option) => (
                  <button key={option.value} type="button" onClick={() => updateParam('category', option.value)} aria-pressed={category === option.value} className={`chip ${category === option.value ? '!border-gold-500 !bg-gold-500 !text-charcoal-950' : ''}`}>{option.label}</button>
                ))}
              </div>
            </div>
            <div className="grid w-full gap-4 sm:grid-cols-2 lg:w-[32rem]">
              <div>
                <label htmlFor="experience-destination" className="mb-1.5 block text-xs font-semibold">{t('catalogue.destination')}</label>
                <select id="experience-destination" value={destination} onChange={(event) => updateParam('destination', event.target.value)} className="input">
                  <option value="">{t('catalogue.anyDestination')}</option>
                  {destinations.map((option) => <option key={option._id} value={option._id}>{option.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="experience-sort" className="mb-1.5 block text-xs font-semibold">{t('catalogue.sortBy')}</label>
                <select id="experience-sort" value={sort} onChange={(event) => updateParam('sort', event.target.value)} className="input">
                  <option value="">{t('catalogue.sortRatingShort')}</option>
                  <option value="price-low">{t('catalogue.priceLowHigh')}</option>
                  <option value="price-high">{t('catalogue.priceHighLow')}</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10" aria-live="polite">
          {!error && experiences && <p className="mb-5 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('catalogue.experiencesResultsCount', { count: experiences.length })}</p>}
          {error && <ErrorState message={t('catalogue.experiencesLoadError')} onRetry={load} />}
          {!error && !experiences && <SkeletonGrid count={9} />}
          {!error && experiences && experiences.length === 0 && <EmptyState icon={Sparkles} title={t('catalogue.noExperiencesTitle')} description={t('catalogue.noExperiencesDescription')} />}
          {!error && experiences && experiences.length > 0 && <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{experiences.map((experience, index) => <ExperienceCard key={experience._id} experience={experience} index={index} />)}</div>}
        </section>
      </main>
    </div>
  );
}
