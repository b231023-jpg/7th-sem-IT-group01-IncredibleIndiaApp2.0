import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { History } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';
import AdminPagination from '../../components/admin/AdminPagination';

export default function AdminActivity() {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [targetType, setTargetType] = useState('');
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    setItems(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (search.trim()) params.set('search', search.trim());
      if (targetType) params.set('targetType', targetType);
      const { data } = await api.get(`/admin/activity?${params.toString()}`);
      setItems(data.data);
      setPagination(data.pagination);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [page, targetType]); // eslint-disable-line react-hooks/exhaustive-deps

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    load();
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.activityTitle')} subtitle={t('admin.activitySubtitle')} />
      <main className="mt-8">
        <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2" role="search">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('admin.activitySearch')}
            aria-label={t('admin.search')}
            className="input !w-60 !py-2 text-sm"
          />
          <select value={targetType} onChange={(event) => { setTargetType(event.target.value); setPage(1); }} aria-label={t('admin.filters')} className="input !w-44 !py-2 text-sm">
            <option value="">{t('admin.all')}</option>
            {['destination', 'package', 'booking', 'user', 'business', 'review'].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
          <button type="submit" className="btn-secondary !px-4 !py-2 text-xs">{t('admin.search')}</button>
        </form>

        <div className="mt-6">
          {error && <ErrorState message={t('admin.loadError')} onRetry={load} />}
          {!error && !items && <SkeletonGrid count={4} />}
          {!error && items && items.length === 0 && (
            <EmptyState icon={History} title={t('admin.activityEmpty')} description={t('admin.emptySearch')} />
          )}
          {!error && items && items.length > 0 && (
            <ol className="space-y-3">
              {items.map((entry) => (
                <li key={entry._id} className="rounded-card border border-black/[0.07] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      <span className="font-mono text-xs text-brass-700">{entry.action}</span>
                      <span className="mx-2 text-navy-800/70 dark:text-porcelain/55">·</span>
                      {entry.targetLabel || entry.targetType}
                    </p>
                    <time className="text-xs text-navy-800/70 dark:text-porcelain/55" dateTime={entry.createdAt}>
                      {new Date(entry.createdAt).toLocaleString(i18n.resolvedLanguage || 'en', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </div>
                  <p className="mt-1 text-xs text-navy-800/70 dark:text-porcelain/55">
                    {t('admin.activityActor')}: {entry.actorName}
                    {entry.detail ? ` · ${entry.detail}` : ''}
                  </p>
                </li>
              ))}
            </ol>
          )}
          <AdminPagination pagination={pagination} onPage={setPage} />
        </div>
      </main>
    </div>
  );
}
