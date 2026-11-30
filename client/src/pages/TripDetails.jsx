import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MapPin, Clock, Printer, Share2, Wallet, Users, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { formatINR } from '../utils/constants';
import { SkeletonLine } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';

export default function TripDetails() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setTrip(null);
    setError(false);
    api.get(`/trips/${id}`).then(({ data }) => {
      if (active) setTrip(data.data);
    }).catch(() => {
      if (active) setError(true);
    });
    return () => { active = false; };
  }, [id]);

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t('tripDetails.shareSuccess'));
    } catch {
      toast.error(t('tripDetails.shareError'));
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState message={t('tripDetails.notFound')} action={<Link to="/my-trips" className="btn-secondary"><ArrowLeft size={15} className="rtl:rotate-180" /> {t('tripDetails.back')}</Link>} />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="mx-auto max-w-4xl space-y-3 px-4 py-16" role="status" aria-label={t('common.loading')}>
        <SkeletonLine className="h-8 w-1/2" />
        <SkeletonLine className="h-40 w-full" />
        <SkeletonLine className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-card bg-navy-950 p-6 text-white sm:p-8">
        <Link to="/my-trips" className="inline-flex items-center gap-1.5 text-sm text-porcelain/65 hover:text-white"><ArrowLeft size={15} className="rtl:rotate-180" /> {t('tripDetails.back')}</Link>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="eyebrow !text-brass-300">{trip.destinationName}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{trip.title}</h1>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-porcelain/70">
              <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {trip.destinationName}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar size={14} /> {t('tripDetails.daysCount', { count: trip.itinerary.length })}</span>
              {trip.startDate && <span>{new Date(trip.startDate).toLocaleDateString(i18n.resolvedLanguage || 'en', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-porcelain/70">
              <span className="inline-flex items-center gap-1.5"><Users size={14} /> {t('trips.travelers', { count: trip.travelers })}</span>
              <span className="inline-flex items-center gap-1.5"><Wallet size={14} /> {formatINR(trip.estimatedTotalCostINR)} {t('tripDetails.estimated')}</span>
            </div>
          </div>
          <div className="flex gap-2 print:hidden">
            <button type="button" onClick={handleShare} className="btn-secondary !border-white/20 !bg-white/10 !py-2 !text-white hover:!bg-white/15"><Share2 size={14} /> {t('common.share')}</button>
            <button type="button" onClick={() => window.print()} className="btn-primary !py-2 text-sm"><Printer size={14} /> {t('tripDetails.print')}</button>
          </div>
        </div>
      </section>

      <div className="mt-6 space-y-4">
        {trip.itinerary.map((day) => (
          <article key={day.day} className="card p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">{t('itinerary.day', { day: day.day })}</h2>
              {day.estimatedDistanceKm !== undefined && <span className="text-xs text-navy-800/50 dark:text-porcelain/50">~{day.estimatedDistanceKm} km</span>}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {['morning', 'afternoon', 'evening'].map((slot) => (
                <div key={slot} className="rounded-control bg-porcelain p-4 dark:bg-white/[0.06]">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sage-700 dark:text-sage-300"><Clock size={12} /> {t(`itinerary.${slot}`)}</p>
                  <p className="mt-2 text-sm font-semibold">{day[slot].title}</p>
                  <p className="mt-1 text-xs leading-5 text-navy-800/65 dark:text-porcelain/65">{day[slot].description}</p>
                  <p className="mt-2 text-xs font-medium">{formatINR(day[slot].cost)}</p>
                </div>
              ))}
            </div>
            {day.localTip && <p className="mt-4 rounded-control bg-sage-50 p-3 text-xs leading-5 text-sage-800 dark:bg-sage-500/10 dark:text-sage-200">{t('planner.localTip')}: {day.localTip}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
