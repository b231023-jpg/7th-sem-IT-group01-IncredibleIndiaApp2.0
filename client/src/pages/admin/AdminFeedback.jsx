import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Inbox, Mail, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { SkeletonLine } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

const STATUS_FILTERS = ['', 'new', 'read', 'resolved'];

export default function AdminFeedback() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setError(false);
    try {
      const { data } = await api.get('/admin/feedback', {
        params: { status: status || undefined, search: search || undefined, page, limit: 12 },
      });
      setItems(data.data);
      setPagination(data.pagination);
    } catch {
      setError(true);
    }
  }, [status, search, page]);

  useEffect(() => { load(); }, [load]);

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function updateStatus(item, nextStatus) {
    setBusyId(item._id);
    try {
      const { data } = await api.put(`/admin/feedback/${item._id}`, { status: nextStatus });
      setItems((current) => current.map((entry) => (entry._id === item._id ? data.data : entry)));
      toast.success(t('admin.feedback.updated'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.feedback.updateError'));
    } finally {
      setBusyId('');
    }
  }

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow">{t('admin.feedback.eyebrow')}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold">{t('admin.feedback.title')}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('admin.feedback.subtitle')}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter || 'all'}
              type="button"
              onClick={() => { setStatus(filter); setPage(1); }}
              aria-pressed={status === filter}
              className={`chip ${status === filter ? '!border-gold-500 !bg-gold-500 !text-charcoal-950' : ''}`}
            >
              {t(`admin.feedback.filters.${filter || 'all'}`)}
            </button>
          ))}
        </div>
        <form onSubmit={submitSearch} className="flex w-full max-w-sm gap-2">
          <label className="relative flex-1">
            <span className="sr-only">{t('admin.feedback.searchLabel')}</span>
            <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 opacity-50" aria-hidden="true" />
            <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder={t('admin.feedback.searchPlaceholder')} className="input ps-9" />
          </label>
          <button type="submit" className="btn-secondary !py-2">{t('common.search')}</button>
        </form>
      </div>

      {error && <div className="mt-6"><ErrorState message={t('admin.feedback.loadError')} onRetry={load} /></div>}
      {!error && !items && <div className="mt-6 space-y-3"><SkeletonLine className="h-28" /><SkeletonLine className="h-28" /></div>}
      {!error && items && items.length === 0 && (
        <div className="mt-6"><EmptyState icon={Inbox} title={t('admin.feedback.emptyTitle')} description={t('admin.feedback.emptyBody')} /></div>
      )}

      {!error && items && items.length > 0 && (
        <div className="mt-6 space-y-3">
          {items.map((item) => (
            <article key={item._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-semibold">{item.name}</h2>
                    <span className="rounded-full bg-ivory px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider dark:bg-white/10">{item.topic}</span>
                    <span className="rounded-full bg-gold-100 px-2.5 py-1 text-[11px] font-semibold dark:bg-gold-500/20">{t(`admin.feedback.status.${item.status}`)}</span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-charcoal-800/80 dark:text-ivory/80">
                    <Mail size={12} aria-hidden="true" /> <a href={`mailto:${item.email}`} className="underline underline-offset-2">{item.email}</a>
                    <span aria-hidden="true">·</span> {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.status === 'new' && (
                    <button type="button" onClick={() => updateStatus(item, 'read')} disabled={busyId === item._id} className="btn-ghost !py-2 text-sm">
                      {t('admin.feedback.markRead')}
                    </button>
                  )}
                  {item.status !== 'resolved' && (
                    <button type="button" onClick={() => updateStatus(item, 'resolved')} disabled={busyId === item._id} className="btn-primary !py-2 text-sm">
                      <CheckCircle2 size={15} aria-hidden="true" /> {t('admin.feedback.markResolved')}
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-charcoal-800/80 dark:text-ivory/75">{item.message}</p>
              {item.adminNote && <p className="mt-2 rounded-control bg-ivory/50 p-3 text-xs leading-5 dark:bg-white/5">{item.adminNote}</p>}
            </article>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1} className="btn-ghost !py-2 text-sm">
            {t('admin.feedback.previous')}
          </button>
          <span className="text-xs text-charcoal-800/80 dark:text-ivory/80">
            {t('admin.feedback.pageOf', { page: pagination.page, pages: pagination.pages })}
          </span>
          <button type="button" onClick={() => setPage((current) => Math.min(pagination.pages, current + 1))} disabled={page >= pagination.pages} className="btn-ghost !py-2 text-sm">
            {t('admin.feedback.next')}
          </button>
        </div>
      )}
    </div>
  );
}
