import ScrollTitle from '../components/common/ScrollTitle';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarDays, CheckCircle2, Clock, MapPin, Ticket, Users, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatINR } from '../utils/constants';
import { SkeletonLine } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import BookingPaymentButton from '../components/booking/BookingPaymentButton';

const STATUS_STYLES = {
  pending: 'bg-gold-100 text-charcoal-950 dark:bg-gold-500/20 dark:text-gold-100',
  requested: 'bg-gold-100 text-charcoal-950 dark:bg-gold-500/20 dark:text-gold-100',
  confirmed: 'bg-success-100 text-success-800 dark:bg-success-500/20 dark:text-success-200',
  accepted: 'bg-success-100 text-success-800 dark:bg-success-500/20 dark:text-success-200',
  completed: 'bg-ivory text-charcoal-950 dark:bg-white/10 dark:text-ivory',
  cancelled: 'bg-danger-100 text-danger-800 dark:bg-danger-500/15 dark:text-danger-200',
  declined: 'bg-danger-100 text-danger-800 dark:bg-danger-500/15 dark:text-danger-200',
};

export default function MyBookings() {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState(false);
  const [cancellingId, setCancellingId] = useState('');

  const load = useCallback(async () => {
    setError(false);
    try {
      const { data } = await api.get('/bookings/mine');
      setBookings(data.data);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function cancel(booking) {
    if (!window.confirm(t('bookings.cancelConfirm', { name: booking.itemName }))) return;
    setCancellingId(booking._id);
    try {
      const { data } = await api.patch(`/bookings/${booking._id}/status`, { status: 'cancelled' });
      setBookings((current) => current.map((item) => (item._id === booking._id ? { ...item, ...data.data } : item)));
      toast.success(t('bookings.cancelledToast'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('bookings.cancelError'));
    } finally {
      setCancellingId('');
    }
  }

  function markPaid(updated) {
    setBookings((current) => current.map((item) => (item._id === updated._id ? { ...item, ...updated } : item)));
  }

  const canCancel = (booking) => ['pending', 'requested', 'confirmed', 'accepted'].includes(booking.status);

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow">{t('bookings.eyebrow')}</p>
        <ScrollTitle as="h1" className="mt-2 font-display text-3xl font-semibold">{t('bookings.myTitle')}</ScrollTitle>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('bookings.mySubtitle')}</p>
      </div>

      {error && <ErrorState message={t('bookings.loadError')} onRetry={load} />}
      {!error && !bookings && <div className="space-y-3"><SkeletonLine className="h-32" /><SkeletonLine className="h-32" /></div>}
      {!error && bookings && bookings.length === 0 && (
        <EmptyState
          icon={Ticket}
          title={t('bookings.emptyTitle')}
          description={t('bookings.emptyBody')}
        />
      )}

      {!error && bookings && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <article key={booking._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 dark:text-gold-300">
                    {booking.type === 'package' ? t('bookings.packageType') : t('bookings.guideType')}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold">
                    {booking.package?.slug ? <Link to={`/packages/${booking.package.slug}`} className="hover:underline">{booking.itemName}</Link> : booking.itemName}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-charcoal-800/80 dark:text-ivory/80">
                    <span className="flex items-center gap-1"><CalendarDays size={12} aria-hidden="true" /> {String(booking.travelDate).slice(0, 10)}</span>
                    <span className="flex items-center gap-1"><Users size={12} aria-hidden="true" /> {t('bookings.travelersCount', { count: booking.travelers })}</span>
                    {booking.business?.destinationName && <span className="flex items-center gap-1"><MapPin size={12} aria-hidden="true" /> {booking.business.destinationName}</span>}
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[booking.status] || STATUS_STYLES.pending}`}>
                  {t(`bookings.status.${booking.status}`)}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone pt-4 dark:border-white/10">
                <div>
                  <p className="font-display text-xl font-semibold">{booking.type === 'guide' && booking.amountINR === 0 ? t('guideBooking.feeOnRequest') : formatINR(booking.amountINR)}</p>
                  <p className="text-[11px] text-charcoal-800/80 dark:text-ivory/80">
                    {booking.type === 'guide' ? t('bookings.guidePaymentNote') : t('bookings.serverPriceNote')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {booking.type === 'package' && booking.status === 'pending' && booking.amountINR > 0 && (
                    <BookingPaymentButton
                      booking={booking}
                      onPaid={markPaid}
                      className="btn-primary !py-2 text-sm"
                    />
                  )}
                  {canCancel(booking) && (
                    <button
                      type="button"
                      onClick={() => cancel(booking)}
                      disabled={cancellingId === booking._id}
                      className="btn-ghost !py-2 text-sm text-danger-700 dark:text-danger-300"
                    >
                      <XCircle size={15} aria-hidden="true" /> {cancellingId === booking._id ? t('bookings.cancelling') : t('bookings.cancel')}
                    </button>
                  )}
                  {booking.status === 'completed' && (
                    <span className="flex items-center gap-1 text-xs text-charcoal-700 dark:text-sage-300"><CheckCircle2 size={14} aria-hidden="true" /> {t('bookings.completedNote')}</span>
                  )}
                  {booking.status === 'pending' && booking.type === 'package' && (
                    <span className="flex items-center gap-1 text-xs text-charcoal-800/80 dark:text-ivory/80"><Clock size={14} aria-hidden="true" /> {t('bookings.awaitingPayment')}</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
