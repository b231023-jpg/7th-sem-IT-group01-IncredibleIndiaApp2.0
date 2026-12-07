import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Star, Eye, EyeOff, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';
import AdminPagination from '../../components/admin/AdminPagination';
import AdminConfirmDialog from '../../components/admin/AdminConfirmDialog';

export default function AdminReviews() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sentiment, setSentiment] = useState('');
  const [itemType, setItemType] = useState('');
  const [error, setError] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setError(false);
    setItems(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (sentiment) params.set('sentiment', sentiment);
      if (itemType) params.set('itemType', itemType);
      const { data } = await api.get(`/admin/reviews?${params.toString()}`);
      setItems(data.data);
      setPagination(data.pagination);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [page, sentiment, itemType]); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggleHidden(review) {
    try {
      await api.put(`/admin/reviews/${review._id}/hidden`, { hidden: !review.hidden });
      setItems((current) => current.map((item) => (item._id === review._id ? { ...item, hidden: !item.hidden } : item)));
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.delete(`/admin/reviews/${deleting._id}`);
      toast.success(t('admin.deleted'));
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    } finally {
      setBusy(false);
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    load();
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.reviewsTitle')} subtitle={t('admin.reviewsSubtitle')} />
      <main className="mt-8">
        <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2" role="search">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('admin.reviewsSearch')}
            aria-label={t('admin.search')}
            className="input !w-60 !py-2 text-sm"
          />
          <select value={sentiment} onChange={(event) => { setSentiment(event.target.value); setPage(1); }} aria-label={t('admin.reviewsSentimentFilter')} className="input !w-44 !py-2 text-sm">
            <option value="">{t('admin.reviewsSentimentFilter')}</option>
            <option value="positive">{t('admin.positive')}</option>
            <option value="neutral">{t('admin.neutral')}</option>
            <option value="negative">{t('admin.negative')}</option>
          </select>
          <select value={itemType} onChange={(event) => { setItemType(event.target.value); setPage(1); }} aria-label={t('admin.reviewsItemFilter')} className="input !w-44 !py-2 text-sm">
            <option value="">{t('admin.reviewsItemFilter')}</option>
            <option value="destination">destination</option>
            <option value="hotel">hotel</option>
            <option value="experience">experience</option>
            <option value="business">business</option>
          </select>
          <button type="submit" className="btn-secondary !px-4 !py-2 text-xs">{t('admin.search')}</button>
        </form>

        <div className="mt-6">
          {error && <ErrorState message={t('admin.loadError')} onRetry={load} />}
          {!error && !items && <SkeletonGrid count={4} />}
          {!error && items && items.length === 0 && (
            <EmptyState icon={Star} title={t('admin.reviewsEmpty')} description={t('admin.emptySearch')} />
          )}
          {!error && items && items.length > 0 && (
            <div className="space-y-3">
              {items.map((review) => (
                <article key={review._id} className="flex flex-wrap items-start justify-between gap-4 rounded-card border border-stone bg-white p-4 dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      {review.userName}
                      <span className="inline-flex items-center gap-1 rounded-control bg-ivory px-2 py-0.5 text-[10px] font-semibold text-charcoal-800 dark:bg-white/10 dark:text-ivory">
                        {t('admin.reviewsRating', { rating: review.rating })}
                      </span>
                      <span className={`rounded-control px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${review.sentiment === 'negative' ? 'bg-danger-50 text-danger-700 dark:bg-danger-500/15 dark:text-danger-300' : review.sentiment === 'positive' ? 'bg-success-100 text-success-800 dark:bg-success-500/15 dark:text-success-200' : 'bg-ivory text-charcoal-800 dark:bg-white/10 dark:text-ivory'}`}>
                        {t(`admin.${review.sentiment}`)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-charcoal-800/80 dark:text-ivory/80">{review.itemType}</span>
                    </p>
                    <p className="mt-2 text-sm text-charcoal-800/80 dark:text-ivory/80">{review.comment}</p>
                    {review.hidden && <p className="mt-1 text-xs font-medium text-danger-700">{t('admin.reviewsHidden')}</p>}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => toggleHidden(review)} className="btn-ghost !p-2" aria-label={review.hidden ? t('admin.reviewsUnhide') : t('admin.reviewsHide')}>
                      {review.hidden ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button type="button" onClick={() => setDeleting(review)} className="btn-ghost !p-2 text-danger-700" aria-label={t('admin.delete')}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <AdminPagination pagination={pagination} onPage={setPage} />
        </div>
      </main>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        title={t('admin.confirmDelete', { name: deleting?.userName || '' })}
        body={t('admin.deleteBody')}
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
