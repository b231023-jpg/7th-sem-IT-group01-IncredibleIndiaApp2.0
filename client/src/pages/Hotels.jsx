import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Hotel as HotelIcon, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import HotelCard from '../components/cards/HotelCard';
import CatalogueIntro from '../components/common/CatalogueIntro';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

export default function Hotels() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [hotels, setHotels] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [error, setError] = useState(false);

  const destination = params.get('destination') || '';
  const priceTier = params.get('priceTier') || '';
  const minRating = params.get('minRating') || '';
  const ecoFriendly = params.get('ecoFriendly') === 'true';
  const sort = params.get('sort') || '';

  const load = useCallback(async () => {
    setError(false);
    setHotels(null);
    try {
      const query = {};
      if (destination) query.destination = destination;
      if (priceTier) query.priceTier = priceTier;
      if (minRating) query.minRating = minRating;
      if (ecoFriendly) query.ecoFriendly = true;
      if (sort) query.sort = sort;
      const { data } = await api.get('/hotels', { params: query });
      setHotels(data.data);
    } catch {
      setError(true);
    }
  }, [destination, priceTier, minRating, ecoFriendly, sort]);

  useEffect(() => {
    let active = true;
    api.get('/hotels/meta')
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
      <CatalogueIntro eyebrow={t('nav.hotels')} title={t('catalogue.hotelsTitle')} subtitle={t('catalogue.hotelsSubtitle')} />
      <main className="page-shell py-10 sm:py-14">
        <section className="card p-4 sm:p-6" aria-label={t('catalogue.filters')}>
          <div className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16} aria-hidden="true" /> {t('catalogue.filters')}</div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="hotel-destination" className="mb-1.5 block text-xs font-semibold">{t('catalogue.destination')}</label>
              <select id="hotel-destination" value={destination} onChange={(event) => updateParam('destination', event.target.value)} className="input">
                <option value="">{t('catalogue.anyDestination')}</option>
                {destinations.map((option) => <option key={option._id} value={option._id}>{option.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="hotel-price" className="mb-1.5 block text-xs font-semibold">{t('common.budget')}</label>
              <select id="hotel-price" value={priceTier} onChange={(event) => updateParam('priceTier', event.target.value)} className="input capitalize">
                <option value="">{t('catalogue.anyPrice')}</option>
                {['budget', 'moderate', 'premium', 'luxury'].map((option) => <option key={option} value={option}>{t(`common.${option}`)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="hotel-rating" className="mb-1.5 block text-xs font-semibold">{t('common.rating')}</label>
              <select id="hotel-rating" value={minRating} onChange={(event) => updateParam('minRating', event.target.value)} className="input">
                <option value="">{t('catalogue.anyRating')}</option>
                <option value="4">{t('catalogue.fourPlusStars')}</option>
                <option value="4.5">{t('catalogue.fourHalfPlusStars')}</option>
              </select>
            </div>
            <div>
              <label htmlFor="hotel-sort" className="mb-1.5 block text-xs font-semibold">{t('catalogue.sortBy')}</label>
              <select id="hotel-sort" value={sort} onChange={(event) => updateParam('sort', event.target.value)} className="input">
                <option value="">{t('catalogue.sortRatingShort')}</option>
                <option value="price-low">{t('catalogue.priceLowHigh')}</option>
                <option value="price-high">{t('catalogue.priceHighLow')}</option>
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-3 self-end rounded-control border border-black/10 p-3 text-sm dark:border-white/15">
              <input type="checkbox" checked={ecoFriendly} onChange={(event) => updateParam('ecoFriendly', event.target.checked ? 'true' : '')} className="h-4 w-4 accent-sage-500" />
              {t('catalogue.ecoFriendlyOnly')}
            </label>
          </div>
        </section>

        <section className="mt-10" aria-live="polite">
          {!error && hotels && <p className="mb-5 text-sm text-navy-800/70 dark:text-porcelain/60">{t('catalogue.hotelsResultsCount', { count: hotels.length })}</p>}
          {error && <ErrorState message={t('catalogue.hotelsLoadError')} onRetry={load} />}
          {!error && !hotels && <SkeletonGrid count={9} />}
          {!error && hotels && hotels.length === 0 && <EmptyState icon={HotelIcon} title={t('catalogue.noHotelsTitle')} description={t('catalogue.noHotelsDescription')} />}
          {!error && hotels && hotels.length > 0 && <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{hotels.map((hotel, index) => <HotelCard key={hotel._id} hotel={hotel} index={index} />)}</div>}
        </section>
      </main>
    </div>
  );
}
