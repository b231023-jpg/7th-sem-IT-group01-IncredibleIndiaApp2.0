import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Check, CheckCircle2, Clock, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { formatINR } from '../../utils/constants';
import { SkeletonLine } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

const REQUEST_STATUS_STYLES = {
  requested: 'bg-gold-100 text-charcoal-950 dark:bg-gold-500/20 dark:text-gold-100',
  accepted: 'bg-success-100 text-success-800 dark:bg-success-500/20 dark:text-success-200',
  declined: 'bg-danger-100 text-danger-800 dark:bg-danger-500/15 dark:text-danger-200',
  cancelled: 'bg-danger-100 text-danger-800 dark:bg-danger-500/15 dark:text-danger-200',
  completed: 'bg-ivory text-charcoal-950 dark:bg-white/10 dark:text-ivory',
};

export default function ProviderBookings() {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState(null);
  const [guides, setGuides] = useState([]);
  const [selectedGuideId, setSelectedGuideId] = useState('');
  const [availability, setAvailability] = useState(null);
  const [availabilityError, setAvailabilityError] = useState(false);
  const [error, setError] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [busyDay, setBusyDay] = useState('');

  const load = useCallback(async () => {
    setError(false);
    try {
      const [bookingsRes, guidesRes] = await Promise.all([
        api.get('/bookings/provider'),
        api.get('/businesses/mine'),
      ]);
      setBookings(bookingsRes.data.data);
      const guideList = guidesRes.data.data.filter((business) => business.type === 'guide');
      setGuides(guideList);
      setSelectedGuideId((current) => current || guideList[0]?._id || '');
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!selectedGuideId) {
      setAvailability(null);
      return undefined;
    }
    let active = true;
    setAvailability(null);
    setAvailabilityError(false);
    api.get(`/businesses/${selectedGuideId}/availability`)
      .then(({ data }) => { if (active) setAvailability(data.data); })
      .catch(() => { if (active) setAvailabilityError(true); });
    return () => { active = false; };
  }, [selectedGuideId]);

  const selectedGuide = useMemo(
    () => guides.find((guide) => guide._id === selectedGuideId),
    [guides, selectedGuideId]
  );

  async function updateStatus(booking, status) {
    setBusyId(booking._id);
    try {
      const { data } = await api.patch(`/bookings/${booking._id}/status`, { status });
      setBookings((current) => current.map((item) => (
        item._id === booking._id
          ? { ...item, ...data.data, user: item.user, business: item.business }
          : item
      )));
      toast.success(t('provider.bookings.statusUpdated'));
      if (status === 'accepted') {
        const { data: availabilityData } = await api.get(`/businesses/${booking.business?._id || booking.business}/availability`);
        if (booking.business?._id === selectedGuideId || booking.business === selectedGuideId) setAvailability(availabilityData.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || t('provider.bookings.statusError'));
    } finally {
      setBusyId('');
    }
  }

  async function toggleDay(day) {
    if (!selectedGuideId) return;
    setBusyDay(day.dateKey);
    const nextStatus = day.status === 'available' ? 'unavailable' : 'available';
    try {
      const { data } = await api.put(`/businesses/${selectedGuideId}/availability`, {
        days: [{ date: day.dateKey, status: nextStatus }],
      });
      const saved = data.data[0];
      setAvailability((current) => ({
        ...current,
        days: current.days.map((item) => (item.dateKey === saved.dateKey ? { ...item, ...saved } : item)),
      }));
    } catch (err) {
      toast.error(err.response?.data?.message || t('provider.bookings.availabilityError'));
    } finally {
      setBusyDay('');
    }
  }

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow">{t('provider.bookings.eyebrow')}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold">{t('provider.bookings.title')}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('provider.bookings.subtitle')}</p>
      </div>

      {error && <ErrorState message={t('provider.bookings.loadError')} onRetry={load} />}
      {!error && !bookings && <div className="space-y-3"><SkeletonLine className="h-32" /><SkeletonLine className="h-32" /></div>}

      {!error && guides.length === 0 && (
        <EmptyState icon={Users} title={t('provider.bookings.noGuidesTitle')} description={t('provider.bookings.noGuidesBody')} />
      )}

      {!error && guides.length > 0 && (
        <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section aria-labelledby="guide-requests-title">
            <h2 id="guide-requests-title" className="font-display text-2xl font-semibold">{t('provider.bookings.requestsTitle')}</h2>
            {bookings && bookings.length === 0 && (
              <div className="mt-4"><EmptyState icon={CalendarDays} title={t('provider.bookings.emptyTitle')} description={t('provider.bookings.emptyBody')} /></div>
            )}
            <div className="mt-4 space-y-4">
              {(bookings || []).map((booking) => (
                <article key={booking._id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-700 dark:text-gold-300">{booking.business?.name || t('provider.bookings.guideFallback')}</p>
                      <h3 className="mt-1 font-display text-xl font-semibold">{booking.user?.name || t('provider.bookings.travellerFallback')}</h3>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-charcoal-800/80 dark:text-ivory/80">
                        <span className="flex items-center gap-1"><CalendarDays size={12} aria-hidden="true" /> {String(booking.travelDate).slice(0, 10)}</span>
                        <span className="flex items-center gap-1"><Users size={12} aria-hidden="true" /> {t('bookings.travelersCount', { count: booking.travelers })}</span>
                        <span>{formatINR(booking.amountINR)}</span>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${REQUEST_STATUS_STYLES[booking.status] || REQUEST_STATUS_STYLES.requested}`}>
                      {t(`bookings.status.${booking.status}`)}
                    </span>
                  </div>
                  {booking.contactNote && <p className="mt-3 rounded-control bg-ivory/50 p-3 text-sm leading-6 dark:bg-white/5">{booking.contactNote}</p>}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {booking.status === 'requested' && (
                      <>
                        <button type="button" onClick={() => updateStatus(booking, 'accepted')} disabled={busyId === booking._id} className="btn-primary !py-2 text-sm">
                          <Check size={15} aria-hidden="true" /> {t('provider.bookings.accept')}
                        </button>
                        <button type="button" onClick={() => updateStatus(booking, 'declined')} disabled={busyId === booking._id} className="btn-ghost !py-2 text-sm text-danger-700 dark:text-danger-300">
                          <X size={15} aria-hidden="true" /> {t('provider.bookings.decline')}
                        </button>
                      </>
                    )}
                    {booking.status === 'accepted' && (
                      <button type="button" onClick={() => updateStatus(booking, 'completed')} disabled={busyId === booking._id} className="btn-secondary !py-2 text-sm">
                        <CheckCircle2 size={15} aria-hidden="true" /> {t('provider.bookings.markCompleted')}
                      </button>
                    )}
                    {['declined', 'cancelled', 'completed'].includes(booking.status) && (
                      <span className="flex items-center gap-1 text-xs text-charcoal-800/80 dark:text-ivory/80"><Clock size={13} aria-hidden="true" /> {t('provider.bookings.closedNote')}</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <section className="card p-5" aria-labelledby="availability-title">
              <h2 id="availability-title" className="font-display text-2xl font-semibold">{t('provider.bookings.availabilityTitle')}</h2>
              <p className="mt-1 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">{t('provider.bookings.availabilityNote')}</p>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-xs font-semibold">{t('provider.bookings.guideLabel')}</span>
                <select value={selectedGuideId} onChange={(event) => setSelectedGuideId(event.target.value)} className="input">
                  {guides.map((guide) => <option key={guide._id} value={guide._id}>{guide.name}</option>)}
                </select>
              </label>
              {selectedGuide?.guideFeeINR > 0 && (
                <p className="mt-2 text-xs text-charcoal-800/80 dark:text-ivory/80">{t('provider.bookings.feeNote', { amount: formatINR(selectedGuide.guideFeeINR) })}</p>
              )}

              {availabilityError && <p className="mt-4 text-xs text-danger-700 dark:text-danger-300">{t('provider.bookings.availabilityError')}</p>}
              {!availability && !availabilityError && <SkeletonLine className="mt-4 h-40" />}
              {availability && (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-3">
                  {availability.days.map((day) => (
                    <button
                      key={day.dateKey}
                      type="button"
                      onClick={() => toggleDay(day)}
                      disabled={busyDay === day.dateKey}
                      aria-pressed={day.status === 'available'}
                      aria-label={t(day.status === 'available' ? 'provider.bookings.markUnavailable' : 'provider.bookings.markAvailable', { date: day.dateKey })}
                      className={`rounded-control border px-2 py-2 text-xs font-medium transition-colors ${
                        day.status === 'available'
                          ? 'border-sage-500/40 bg-sage-50 text-charcoal-800 dark:bg-sage-500/15 dark:text-sage-100'
                          : 'border-danger-400/40 bg-danger-50 text-danger-800 dark:bg-danger-500/15 dark:text-danger-200'
                      }`}
                    >
                      {day.dateKey.slice(5)}
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-3 text-[11px] leading-5 text-charcoal-800/80 dark:text-ivory/80">{t('provider.bookings.availabilityLegend')}</p>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
