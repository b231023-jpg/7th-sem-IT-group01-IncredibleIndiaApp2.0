import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Trash2, Pencil, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import EmptyState from './common/EmptyState';
import { SkeletonLine } from './common/Skeleton';

function StarInput({ value, onChange }) {
  const { t } = useTranslation();
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          aria-label={t('reviews.rateStars', { count: n })}
          className="p-0.5"
        >
          <Star
            size={22}
            className={
              (hover || value) >= n
                ? 'fill-gold-400 text-gold-400'
                : 'fill-transparent text-charcoal-800/80 dark:text-ivory/80'
            }
          />
        </button>
      ))}
    </div>
  );
}

/**
 * Drop this into any destination/hotel/experience/business detail page.
 * Writes real reviews via POST /api/reviews, which live-recalculates the
 * parent item's rating/reviewCount on the server — so this is the thing
 * that makes ratings genuinely user-generated rather than fixed seed data.
 */
export default function ReviewsSection({ itemType, itemId }) {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuthStore();
  const [reviews, setReviews] = useState(null);
  const [summary, setSummary] = useState({ averageRating: null, totalReviews: 0 });
  const [error, setError] = useState(false);
  const [form, setForm] = useState({ rating: 0, comment: '' });
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setError(false);
    try {
      const { data } = await api.get('/reviews', { params: { itemType, itemId } });
      setReviews(data.data);
      setSummary({ averageRating: data.averageRating, totalReviews: data.totalReviews });
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemType, itemId]);

  const myReview = reviews?.find((r) => r.user === user?._id);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.rating) {
      toast.error(t('reviews.selectRating'));
      return;
    }
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/reviews/${editingId}`, form);
        toast.success(t('reviews.updated'));
      } else {
        await api.post('/reviews', { itemType, itemId, ...form });
        toast.success(t('reviews.posted'));
      }
      setForm({ rating: 0, comment: '' });
      setEditingId(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('reviews.saveError'));
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(review) {
    setEditingId(review._id);
    setForm({ rating: review.rating, comment: review.comment });
    window.scrollTo({ top: document.getElementById('reviews-form')?.offsetTop - 100, behavior: 'smooth' });
  }

  async function handleDelete(id) {
    if (!window.confirm(t('reviews.deleteConfirm'))) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success(t('reviews.deleted'));
      load();
    } catch {
      toast.error(t('reviews.deleteError'));
    }
  }

  return (
    <div className="mt-12">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">
          {t('reviews.title')}
          {summary.totalReviews > 0 && (
            <span className="ms-2 text-sm font-normal text-charcoal-800/80 dark:text-ivory/80">
              {t('reviews.summary', { rating: summary.averageRating, count: summary.totalReviews })}
            </span>
          )}
        </h2>
      </div>

      {isAuthenticated() && !myReview && !editingId && (
        <form id="reviews-form" onSubmit={handleSubmit} className="card mb-6 space-y-3 p-5">
          <p className="text-sm font-medium">{t('reviews.writeTitle')}</p>
          <StarInput value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
          <textarea
            value={form.comment}
            onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
            placeholder={t('reviews.placeholder')}
            rows={3}
            required
            className="input resize-none"
          />
          <button type="submit" disabled={submitting} className="btn-primary !py-2 text-sm">
            {submitting ? t('reviews.posting') : t('reviews.post')}
          </button>
        </form>
      )}

      {isAuthenticated() && editingId && (
        <form id="reviews-form" onSubmit={handleSubmit} className="card mb-6 space-y-3 border-gold-400 p-5">
          <p className="text-sm font-medium">{t('reviews.editTitle')}</p>
          <StarInput value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
          <textarea
            value={form.comment}
            onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
            rows={3}
            required
            className="input resize-none"
          />
          <div className="flex gap-2">
            <button type="submit" disabled={submitting} className="btn-primary !py-2 text-sm">
              {submitting ? t('reviews.saving') : t('reviews.save')}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ rating: 0, comment: '' });
              }}
              className="btn-ghost !py-2 text-sm"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}

      {!isAuthenticated() && (
        <div className="card mb-6 flex items-center justify-between p-4 text-sm">
          <span className="text-charcoal-800/80 dark:text-ivory/80">{t('reviews.loginPrompt')}</span>
          <Link to="/login" className="font-medium text-charcoal-700 hover:underline dark:text-gold-300">
            {t('reviews.loginCta')}
          </Link>
        </div>
      )}

      {error && <p className="text-sm text-danger-700">{t('reviews.loadError')}</p>}
      {!error && !reviews && (
        <div className="space-y-3">
          <SkeletonLine className="h-16" />
          <SkeletonLine className="h-16" />
        </div>
      )}
      {!error && reviews && reviews.length === 0 && (
        <EmptyState icon={MessageSquare} title={t('reviews.emptyTitle')} description={t('reviews.emptyBody')} />
      )}

      <div className="space-y-3">
        <AnimatePresence>
          {reviews?.map((r) => (
            <motion.div
              key={r._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="card p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{r.userName}</p>
                  <div className="mt-0.5 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={13}
                        className={n <= r.rating ? 'fill-gold-400 text-gold-400' : 'fill-transparent text-charcoal-800/80 dark:text-ivory/80'}
                      />
                    ))}
                    <span className="ms-1 text-xs text-charcoal-800/80 dark:text-ivory/80">
                      {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </span>
                    {r.sentiment && (
                      <span
                        title={t('reviews.keywordBasis')}
                        aria-label={t('reviews.keywordBadge', { sentiment: t(`reviews.sentiment.${r.sentiment}`) })}
                        className={`ms-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          r.sentiment === 'positive'
                            ? 'bg-sage-100 text-charcoal-800 dark:bg-sage-500/20 dark:text-sage-100'
                            : r.sentiment === 'negative'
                              ? 'bg-danger-100 text-danger-800 dark:bg-danger-500/15 dark:text-danger-200'
                              : 'bg-ivory text-charcoal-900 dark:bg-white/10 dark:text-ivory'
                        }`}
                      >
                        {t(`reviews.sentiment.${r.sentiment}`)}
                      </span>
                    )}
                  </div>
                </div>
                {r.user === user?._id && (
                  <div className="flex gap-1">
                    <button type="button" onClick={() => startEdit(r)} aria-label={t('reviews.editLabel')} className="rounded-full p-1.5 hover:bg-black/5 dark:hover:bg-white/10">
                      <Pencil size={13} />
                    </button>
                    <button type="button" onClick={() => handleDelete(r._id)} aria-label={t('reviews.deleteLabel')} className="rounded-full p-1.5 text-danger-700 hover:bg-danger-500/10">
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-2 text-sm text-charcoal-800/80 dark:text-ivory/75">{r.comment}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
