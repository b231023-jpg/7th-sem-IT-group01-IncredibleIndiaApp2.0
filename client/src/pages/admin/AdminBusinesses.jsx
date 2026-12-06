import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Building2, CheckCircle2, Ban } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';

export default function AdminBusinesses() {
  const { t } = useTranslation();
  const [businesses, setBusinesses] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    try {
      const { data } = await api.get('/admin/businesses');
      setBusinesses(data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function setStatus(id, status) {
    try {
      await api.put(`/admin/businesses/${id}/status`, { status });
      setBusinesses((current) => current.map((business) => business._id === id ? { ...business, status } : business));
      toast.success(t('admin.statusUpdated', { status: t(`businessStatus.${status}`) }));
    } catch {
      toast.error(t('admin.statusError'));
    }
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.businessesTitle')} subtitle={t('admin.businessesSubtitle')} />
      <main className="mt-8">
        {error && <ErrorState message={t('admin.businessesLoadError')} onRetry={load} />}
        {!error && !businesses && <SkeletonGrid count={4} />}
        {!error && businesses && businesses.length === 0 && <EmptyState icon={Building2} title={t('admin.emptyBusinessesTitle')} description={t('admin.emptyBusinessesBody')} />}
        {!error && businesses && businesses.length > 0 && (
          <div className="space-y-3">
            {businesses.map((business) => (
              <article key={business._id} className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-black/[0.07] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                <div className="min-w-0"><h2 className="font-display text-lg font-semibold">{business.name}</h2><p className="mt-1 text-xs leading-5 text-navy-800/70 dark:text-porcelain/50">{t(`businessTypes.${business.type}`)} · {business.destinationName}</p><span className="mt-2 inline-flex rounded-control bg-mist px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-navy-800 dark:bg-white/10 dark:text-porcelain">{t(`businessStatus.${business.status}`)}</span></div>
                <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setStatus(business._id, 'approved')} disabled={business.status === 'approved'} className="btn-secondary !py-2 text-xs disabled:opacity-40"><CheckCircle2 size={13} /> {t('admin.approve')}</button><button type="button" onClick={() => setStatus(business._id, 'suspended')} disabled={business.status === 'suspended'} className="btn-ghost !py-2 text-xs text-danger-700 disabled:opacity-40 dark:text-danger-300"><Ban size={13} /> {t('admin.suspend')}</button></div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
