import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Calendar,
  Compass,
  Globe2,
  MapPin,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import api from '../services/api';
import { formatINR } from '../utils/constants';
import ItineraryTimeline from '../components/trip/ItineraryTimeline';
import ErrorState from '../components/common/ErrorState';
import { SkeletonLine } from '../components/common/Skeleton';

export default function SharedTrip() {
  const { t, i18n } = useTranslation();
  const { token } = useParams();
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setPayload(null);
    setError(false);
    api.get(`/shared/trips/${encodeURIComponent(token)}`)
      .then(({ data }) => {
        if (active) setPayload(data.data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => { active = false; };
  }, [token]);

  if (error) {
    return (
      <div className="page-shell mx-auto max-w-3xl py-16 sm:py-20">
        <ErrorState message={t('sharedTrip.notFound')} />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-secondary">{t('sharedTrip.backHome')}</Link>
          <Link to="/explore" className="btn-primary">
            {t('sharedTrip.explore')}<ArrowRight size={15} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="page-shell mx-auto max-w-4xl py-16" role="status" aria-label={t('sharedTrip.loading')}>
        <SkeletonLine className="h-9 w-2/3" />
        <SkeletonLine className="mt-4 h-44 w-full" />
        <SkeletonLine className="mt-4 h-32 w-full" />
      </div>
    );
  }

  const { trip, sharing } = payload;

  return (
    <div className="pb-16">
      <section className="border-b border-stone bg-ivory py-12 text-charcoal-950 dark:border-white/10 dark:bg-charcoal-950 dark:text-ivory sm:py-16">
        <div className="page-shell mx-auto max-w-4xl">
          <p className="eyebrow">{t('sharedTrip.eyebrow')}</p>
          <ScrollTitle as="h1" className="display-title mt-3">{trip.title}</ScrollTitle>
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-charcoal-800/80 dark:text-ivory/85">
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} aria-hidden="true" /> {trip.destinationName}</span>
            <span className="inline-flex items-center gap-1.5"><Calendar size={14} aria-hidden="true" /> {t('tripDetails.daysCount', { count: trip.itinerary?.length || 0 })}</span>
            {trip.startDate && (
              <span>{new Date(trip.startDate).toLocaleDateString(i18n.resolvedLanguage || 'en', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            )}
            <span className="inline-flex items-center gap-1.5"><Users size={14} aria-hidden="true" /> {t('trips.travelers', { count: trip.travelers })}</span>
            <span className="inline-flex items-center gap-1.5"><Wallet size={14} aria-hidden="true" /> {formatINR(trip.estimatedTotalCostINR)} {t('sharedTrip.estimated')}</span>
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-control border border-stone bg-white px-3 py-1.5 text-xs font-semibold dark:border-white/15 dark:bg-white/10">
              <Globe2 size={13} aria-hidden="true" /> {t('sharedTrip.readOnly')}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-control border border-stone bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-white/10">
              <ShieldCheck size={13} aria-hidden="true" />
              {sharing.visibility === 'private' ? t('share.privateOption') : t('share.linkOption')}
            </span>
          </div>
        </div>
      </section>

      <main className="page-shell mx-auto max-w-4xl">
        <p className="mt-6 rounded-control border border-stone bg-white p-4 text-sm leading-6 text-charcoal-800/80 dark:border-white/10 dark:bg-white/[0.04] dark:text-ivory/80">
          {t('sharedTrip.subtitle')} {t('sharedTrip.privacyNote')}
        </p>

        {trip.safetyNotes && (
          <section className="mt-6 rounded-card border border-gold-400/30 bg-gold-50 p-5 text-sm leading-6 dark:bg-gold-500/10" aria-labelledby="shared-safety">
            <ScrollTitle as="h2" id="shared-safety" className="flex items-center gap-2 font-display text-lg font-semibold">
              <ShieldCheck size={17} aria-hidden="true" /> {t('sharedTrip.safetyNotes')}
            </ScrollTitle>
            <p className="mt-2 text-charcoal-800/80 dark:text-ivory/75">{trip.safetyNotes}</p>
          </section>
        )}

        <ItineraryTimeline trip={trip} />

        <section className="mt-10 flex flex-col items-center justify-between gap-4 rounded-card border border-stone bg-ivory p-6 text-charcoal-950 dark:border-white/10 dark:bg-charcoal-900 dark:text-ivory sm:flex-row">
          <div>
            <p className="font-display text-xl font-semibold">{t('sharedTrip.title')}</p>
            <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/85">{t('common.tagline')}</p>
          </div>
          <Link to="/planner" className="btn-accent shrink-0">
            <Compass size={16} aria-hidden="true" /> {t('sharedTrip.planOwn')}
          </Link>
        </section>
      </main>
    </div>
  );
}
