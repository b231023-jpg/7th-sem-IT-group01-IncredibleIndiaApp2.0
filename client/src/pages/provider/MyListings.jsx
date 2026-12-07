import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Store, Star, Trash2, Pencil, CheckCircle2, Clock, Ban, Plus, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import CatalogueIntro from '../../components/common/CatalogueIntro';

const STATUS_STYLE = {
  approved: { icon: CheckCircle2, className: 'bg-success-100 text-success-800 dark:bg-success-500/15 dark:text-success-200' },
  pending: { icon: Clock, className: 'bg-gold-100 text-charcoal-800 dark:bg-gold-500/15 dark:text-gold-200' },
  suspended: { icon: Ban, className: 'bg-danger-50 text-danger-700 dark:bg-danger-500/10 dark:text-danger-300' },
};

export default function MyListings() {
  const { t } = useTranslation();
  const [listings, setListings] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setListings(null);
    try {
      const { data } = await api.get('/businesses/mine');
      setListings(data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete(id, name) {
    if (!window.confirm(t('provider.deleteConfirmBody', { name }))) return;
    try {
      await api.delete(`/businesses/${id}`);
      toast.success(t('provider.deleted'));
      setListings((current) => current.filter((business) => business._id !== id));
    } catch {
      toast.error(t('provider.deleteError'));
    }
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('provider.eyebrow')} title={t('provider.listingsTitle')} subtitle={t('provider.listingsSubtitle')} action={<Link to="/provider/new" className="btn-primary"><Plus size={16} /> {t('provider.addListing')}<ArrowRight size={15} className="rtl:rotate-180" /></Link>} />
      <main className="mt-8">
        {error && <ErrorState message={t('provider.listingsLoadError')} onRetry={load} />}
        {!error && !listings && <SkeletonGrid count={3} className="lg:grid-cols-3" />}
        {!error && listings && listings.length === 0 && <EmptyState icon={Store} title={t('provider.emptyTitle')} description={t('provider.emptyBody')} action={<Link to="/provider/new" className="btn-primary"><Plus size={15} /> {t('provider.addListing')}</Link>} />}
        {!error && listings && listings.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((business) => {
              const status = STATUS_STYLE[business.status] || STATUS_STYLE.pending;
              const StatusIcon = status.icon;
              return (
                <article key={business._id} className="flex flex-col rounded-card border border-stone bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="font-display text-xl font-semibold">{business.name}</h2><p className="mt-1 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">{t(`businessTypes.${business.type}`)} · {business.destinationName}</p></div><span className={`inline-flex shrink-0 items-center gap-1 rounded-control px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${status.className}`}><StatusIcon size={11} /> {t(`businessStatus.${business.status}`)}</span></div>
                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{business.description}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-800/80 dark:text-ivory/80"><span className="inline-flex items-center gap-1"><Star size={12} className="fill-gold-500 text-charcoal-700" /> {business.rating?.toFixed(1)} ({t('provider.reviews', { count: business.reviewCount || 0 })})</span><span>{t('provider.views', { count: business.analytics?.views || 0 })} · {t('provider.inquiriesCount', { count: business.analytics?.inquiriesCount || 0 })}</span></div>
                  <div className="mt-5 flex gap-2 border-t border-stone pt-4 dark:border-white/10"><Link to={`/provider/edit/${business._id}`} className="btn-ghost !px-3 !py-2 flex-1 text-sm"><Pencil size={13} /> {t('common.edit')}</Link><button type="button" onClick={() => handleDelete(business._id, business.name)} aria-label={`${t('common.delete')}: ${business.name}`} className="btn-ghost !px-3 !py-2 text-sm text-danger-700 dark:text-danger-300"><Trash2 size={13} /> {t('common.delete')}</button></div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
