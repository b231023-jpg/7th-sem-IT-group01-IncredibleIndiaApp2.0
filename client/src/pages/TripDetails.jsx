import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MapPin, Printer, Share2, Wallet, Users, Calendar } from 'lucide-react';
import api from '../services/api';
import { formatINR } from '../utils/constants';
import { SkeletonLine } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';
import ItineraryTimeline from '../components/trip/ItineraryTimeline';
import BudgetSplitter from '../components/trip/BudgetSplitter';
import PackingChecklist from '../components/trip/PackingChecklist';
import ShareTripDialog from '../components/trip/ShareTripDialog';

export default function TripDetails() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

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

  function handleShareUpdated(nextShare) {
    setTrip((current) => current ? {
      ...current,
      shareEnabled: nextShare.enabled,
      shareVisibility: nextShare.visibility,
      shareToken: nextShare.token,
    } : current);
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
      <section className="rounded-card bg-charcoal-950 p-6 text-ivory sm:p-8">
        <Link to="/my-trips" className="inline-flex items-center gap-1.5 text-sm text-ivory/85 hover:text-ivory"><ArrowLeft size={15} className="rtl:rotate-180" /> {t('tripDetails.back')}</Link>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="eyebrow !text-gold-300">{trip.destinationName}</p>
            <ScrollTitle as="h1" className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{trip.title}</ScrollTitle>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ivory/85">
              <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {trip.destinationName}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar size={14} /> {t('tripDetails.daysCount', { count: trip.itinerary.length })}</span>
              {trip.startDate && <span>{new Date(trip.startDate).toLocaleDateString(i18n.resolvedLanguage || 'en', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ivory/85">
              <span className="inline-flex items-center gap-1.5"><Users size={14} /> {t('trips.travelers', { count: trip.travelers })}</span>
              <span className="inline-flex items-center gap-1.5"><Wallet size={14} /> {formatINR(trip.estimatedTotalCostINR)} {t('tripDetails.estimated')}</span>
            </div>
          </div>
          <div className="flex gap-2 print:hidden">
            <button type="button" onClick={() => setShareOpen(true)} className="btn-secondary !border-white/20 !bg-white/10 !py-2 !text-ivory hover:!bg-white/15"><Share2 size={14} /> {t('common.share')}</button>
            <button type="button" onClick={() => window.print()} className="btn-accent !py-2 text-sm"><Printer size={14} /> {t('tripDetails.print')}</button>
          </div>
        </div>
      </section>

      <ItineraryTimeline trip={trip} editable onReordered={(nextTrip) => setTrip(nextTrip)} />

      <BudgetSplitter tripId={trip._id} />

      <PackingChecklist tripId={trip._id} initialItems={trip.packingList || []} />

      <ShareTripDialog
        trip={trip}
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        onUpdated={handleShareUpdated}
      />
    </div>
  );
}
