import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Building2, CheckCircle2, Ban } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';
import AdminPagination from '../../components/admin/AdminPagination';

export default function AdminBusinesses() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setItems(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (status) params.set('status', status);
      const { data } = await api.get(`/admin/businesses?${params.toString()}`);
      setItems(data.data);
      setPagination(data.pagination);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [page, status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function setBusinessStatus(id, nextStatus) {
    try {
      await api.put(`/admin/businesses/${id}/status`, { status: nextStatus });
      setItems((current) => current.map((business) => (business._id === id ? { ...business, status: nextStatus } : business)));
      toast.success(t('admin.statusUpdated', { status: t(`businessStatus.${nextStatus}`) }));
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.statusError'));
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    load();
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.businessesTitle')} subtitle={t('admin.businessesSubtitle')} />
      <main className="mt-8">
        <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2" role="search">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('admin.businessesSearch')}
            aria-label={t('admin.search')}
            className="input !w-64 !py-2 text-sm"
          />
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label={t('admin.status')} className="input !w-44 !py-2 text-sm">
            <option value="">{t('admin.businessesStatusFilter')}</option>
            {['pending', 'approved', 'suspended'].map((value) => (
              <option key={value} value={value}>{t(`businessStatus.${value}`)}</option>
            ))}
          </select>
          <button type="submit" className="btn-secondary !px-4 !py-2 text-xs">{t('admin.search')}</button>
        </form>

        <div className="mt-6">
          {error && <ErrorState message={t('admin.loadError')} onRetry={load} />}
          {!error && !items && <SkeletonGrid count={4} />}
          {!error && items && items.length === 0 && (
            <EmptyState icon={Building2} title={t('admin.emptyBusinessesTitle')} description={t('admin.businessesEmpty')} />
          )}
          {!error && items && items.length > 0 && (
            <div className="space-y-3">
              {items.map((business) => (
                <article key={business._id} className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-black/[0.07] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold">{business.name}</h2>
                    <p className="mt-1 text-xs leading-5 text-navy-800/70 dark:text-porcelain/50">
                      {t(`businessTypes.${business.type}`)} · {business.destinationName}
                    </p>
                    <span className="mt-2 inline-flex rounded-control bg-mist px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-navy-800 dark:bg-white/10 dark:text-porcelain">
                      {t(`businessStatus.${business.status}`)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setBusinessStatus(business._id, 'approved')} disabled={business.status === 'approved'} className="btn-secondary !py-2 text-xs disabled:opacity-40">
                      <CheckCircle2 size={13} /> {t('admin.approve')}
                    </button>
                    <button type="button" onClick={() => setBusinessStatus(business._id, 'suspended')} disabled={business.status === 'suspended'} className="btn-ghost !py-2 text-xs text-danger-700 disabled:opacity-40">
                      <Ban size={13} /> {t('admin.suspend')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <AdminPagination pagination={pagination} onPage={setPage} />
        </div>
      </main>
    </div>
  );
}
