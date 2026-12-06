import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import { formatINR } from '../../utils/constants';
import BookingPaymentButton from './BookingPaymentButton';

function todayKey() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString().slice(0, 10);
}

/**
 * Shared booking/request dialog for packages and local guides. It creates the
 * booking first (server computes the amount), then shows payment only when the
 * server says Razorpay is configured. A guide request never claims payment.
 */
export default function BookingDialog({ open, onClose, mode, item }) {
  const { t } = useTranslation();
  const { token, user } = useAuthStore();
  const dialogRef = useRef(null);
  const [form, setForm] = useState({ travelers: 1, travelDate: '', contactNote: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const [paymentConfigured, setPaymentConfigured] = useState(false);
  const [availability, setAvailability] = useState(null);

  const isGuide = mode === 'guide';
  const title = isGuide ? item?.name : item?.title;
  const unitPrice = isGuide ? item?.guideFeeINR || 0 : item?.priceINR || 0;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setForm({ travelers: 1, travelDate: '', contactNote: '' });
    setCreated(null);
    setError('');
    setPaymentConfigured(false);
    setAvailability(null);

    if (isGuide && item?._id) {
      let active = true;
      api.get(`/businesses/${item._id}/availability`)
        .then(({ data }) => { if (active) setAvailability(data.data); })
        .catch(() => { if (active) setAvailability(null); });
      return () => { active = false; };
    }
    return undefined;
  }, [open, isGuide, item?._id]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = isGuide
        ? { type: 'guide', businessId: item._id, ...form }
        : { type: 'package', packageId: item._id, ...form };
      const { data } = await api.post('/bookings', payload);
      setCreated(data.data);
      setPaymentConfigured(Boolean(data.paymentConfigured));
      toast.success(isGuide ? t('guideBooking.requestSent') : t('bookings.createdPending'));
    } catch (err) {
      const message = err.response?.data?.message || t('bookings.createError');
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  function close() {
    onClose?.();
  }

  const unavailableDates = availability?.days?.filter((day) => day.status === 'unavailable').map((day) => day.dateKey) || [];

  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-[min(94vw,34rem)] rounded-card border border-black/10 bg-porcelain p-0 text-navy-950 shadow-glass backdrop:bg-navy-950/70 dark:border-white/10 dark:bg-navy-950 dark:text-porcelain"
      aria-labelledby="booking-dialog-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClose={close}
    >
      <div className="flex items-start justify-between gap-4 border-b border-black/10 p-5 dark:border-white/10">
        <div>
          <p className="eyebrow">{isGuide ? t('guideBooking.eyebrow') : t('bookings.eyebrow')}</p>
          <h2 id="booking-dialog-title" className="mt-1 font-display text-2xl font-semibold">
            {created ? t('bookings.savedTitle') : title}
          </h2>
        </div>
        <button type="button" onClick={close} aria-label={t('common.close')} className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10">
          <X size={18} />
        </button>
      </div>

      <div className="max-h-[75vh] overflow-y-auto p-5">
        {!token ? (
          <div className="space-y-4">
            <p className="text-sm leading-6 text-navy-900/70 dark:text-porcelain/70">{t('bookings.loginRequired')}</p>
            <Link to="/login" className="btn-primary" onClick={close}>{t('nav.login')}</Link>
          </div>
        ) : created ? (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-control border border-sage-500/30 bg-sage-50 p-4 dark:bg-sage-500/10">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-sage-600 dark:text-sage-300" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">
                  {isGuide ? t('guideBooking.requestedStatus') : t('bookings.pendingStatus')}
                </p>
                <p className="mt-1 text-sm leading-6 text-navy-900/65 dark:text-porcelain/65">
                  {isGuide ? t('guideBooking.requestedBody') : t('bookings.pendingBody')}
                </p>
              </div>
            </div>

            <dl className="space-y-2 rounded-control border border-black/[0.07] p-4 text-sm dark:border-white/10">
              <div className="flex justify-between gap-3"><dt className="opacity-60">{t('bookings.travelDate')}</dt><dd className="font-semibold">{created.travelDate?.slice(0, 10)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="opacity-60">{t('bookings.travelers')}</dt><dd className="font-semibold">{created.travelers}</dd></div>
              <div className="flex justify-between gap-3"><dt className="opacity-60">{t('bookings.amount')}</dt><dd className="font-semibold">{isGuide && created.amountINR === 0 ? t('guideBooking.feeOnRequest') : formatINR(created.amountINR)}</dd></div>
            </dl>

            {!isGuide && created.amountINR > 0 && (
              paymentConfigured ? (
                <div>
                  <p className="mb-2 text-sm font-medium">{t('bookings.paymentReady')}</p>
                  <BookingPaymentButton
                    booking={{ ...created, userName: user?.name, userEmail: user?.email }}
                    onPaid={(booking) => { setCreated(booking); }}
                  />
                </div>
              ) : (
                <div className="rounded-control border border-brass-500/35 bg-brass-50 p-4 text-xs leading-5 text-navy-900/75 dark:bg-brass-500/10 dark:text-porcelain/75">
                  {t('bookings.paymentNotConfigured')}
                </div>
              )
            )}

            {isGuide && created.amountINR > 0 && (
              <p className="text-xs leading-5 text-navy-900/65 dark:text-porcelain/60">
                {t('guideBooking.feeNote', { amount: formatINR(created.amountINR) })}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <Link to="/my-bookings" className="btn-secondary" onClick={close}>{t('bookings.viewMine')}</Link>
              <button type="button" onClick={close} className="btn-ghost">{t('common.close')}</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="rounded-control bg-mist/60 p-3 text-sm dark:bg-white/5">
              <p className="font-medium">
                {isGuide
                  ? unitPrice > 0
                    ? t('guideBooking.unitFee', { amount: formatINR(unitPrice) })
                    : t('guideBooking.feeOnRequest')
                  : t('bookings.perPerson', { amount: formatINR(unitPrice) })}
              </p>
              <p className="mt-1 text-xs opacity-60">{t('bookings.serverPriceNote')}</p>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold">{t('bookings.travelers')}</span>
              <input
                type="number"
                min="1"
                max="30"
                required
                value={form.travelers}
                onChange={(event) => setForm((current) => ({ ...current, travelers: Number(event.target.value) }))}
                className="input"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold">{t('bookings.travelDate')}</span>
              <input
                type="date"
                required
                min={todayKey()}
                value={form.travelDate}
                onChange={(event) => setForm((current) => ({ ...current, travelDate: event.target.value }))}
                className="input"
              />
            </label>

            {isGuide && unavailableDates.length > 0 && (
              <p className="rounded-control border border-brass-500/30 bg-brass-50 p-3 text-xs leading-5 dark:bg-brass-500/10">
                {t('guideBooking.unavailableDates', { dates: unavailableDates.slice(0, 6).join(', ') })}
              </p>
            )}

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold">{t('bookings.noteLabel')}</span>
              <textarea
                rows={3}
                maxLength={1000}
                value={form.contactNote}
                onChange={(event) => setForm((current) => ({ ...current, contactNote: event.target.value }))}
                placeholder={t('bookings.notePlaceholder')}
                className="input resize-none"
              />
            </label>

            {error && <p className="text-sm text-danger-700 dark:text-danger-300" role="alert">{error}</p>}

            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={submitting} className="btn-primary">
                <CalendarDays size={16} aria-hidden="true" />
                {submitting ? t('bookings.submitting') : isGuide ? t('guideBooking.submit') : t('bookings.submit')}
              </button>
              <button type="button" onClick={close} className="btn-ghost">{t('common.cancel')}</button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
