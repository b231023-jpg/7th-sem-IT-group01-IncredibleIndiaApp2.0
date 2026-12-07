import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import BusinessCard from '../components/cards/BusinessCard';
import CatalogueIntro from '../components/common/CatalogueIntro';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { BUSINESS_TYPES } from '../utils/constants';

export default function Businesses() {
  const { t } = useTranslation();
  const [type, setType] = useState('');
  const [businesses, setBusinesses] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    setBusinesses(null);
    try {
      const { data } = await api.get('/businesses', { params: type ? { type } : {} });
      setBusinesses(data.data);
    } catch {
      setError(true);
    }
  }, [type]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-[70vh]">
      <CatalogueIntro
        eyebrow={t('nav.explore')}
        title={t('catalogue.businessesTitle')}
        subtitle={t('catalogue.businessesSubtitle')}
        action={<Link to="/provider" className="btn-primary">{t('catalogue.listBusiness')}</Link>}
      />
      <main className="page-shell py-10 sm:py-14">
        <section className="card p-4 sm:p-6" aria-label={t('catalogue.filters')}>
          <div className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16} aria-hidden="true" /> {t('catalogue.category')}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => setType('')} aria-pressed={!type} className={`chip ${!type ? '!border-gold-500 !bg-gold-500 !text-charcoal-950' : ''}`}>{t('catalogue.all')}</button>
            {BUSINESS_TYPES.map((option) => (
              <button key={option.value} type="button" onClick={() => setType(option.value)} aria-pressed={type === option.value} className={`chip ${type === option.value ? '!border-gold-500 !bg-gold-500 !text-charcoal-950' : ''}`}>{option.label}</button>
            ))}
          </div>
        </section>

        <section className="mt-10" aria-live="polite">
          {error && <ErrorState message={t('catalogue.businessesLoadError')} onRetry={load} />}
          {!error && !businesses && <SkeletonGrid count={6} />}
          {!error && businesses && businesses.length === 0 && <EmptyState icon={Building2} title={t('catalogue.noBusinessesTitle')} description={t('catalogue.noBusinessesDescription')} />}
          {!error && businesses && businesses.length > 0 && <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{businesses.map((business, index) => <BusinessCard key={business._id} business={business} index={index} />)}</div>}
        </section>
      </main>
    </div>
  );
}
