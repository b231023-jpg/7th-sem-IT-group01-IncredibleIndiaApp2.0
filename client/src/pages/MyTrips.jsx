import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Sparkles, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import TripCard from '../components/cards/TripCard';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import CatalogueIntro from '../components/common/CatalogueIntro';
import ShareTripDialog from '../components/trip/ShareTripDialog';

const TABS = ['', 'upcoming', 'completed'];

export default function MyTrips() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('');
  const [trips, setTrips] = useState(null);
  const [error, setError] = useState(false);
  const [shareTrip, setShareTrip] = useState(null);

  async function load() {
    setError(false);
    setTrips(null);
    try {
      const { data } = await api.get('/trips', { params: tab ? { status: tab } : {} });
      setTrips(data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
  }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete(id) {
    if (!window.confirm(t('trips.deleteConfirmBody'))) return;
    try {
      await api.delete(`/trips/${id}`);
      setTrips((current) => current.filter((trip) => trip._id !== id));
      toast.success(t('trips.deleted'));
    } catch {
      toast.error(t('trips.deleteError'));
    }
  }

  function handleShareUpdated(nextShare) {
    setTrips((current) => current.map((trip) => (
      trip._id === shareTrip?._id
        ? { ...trip, shareEnabled: nextShare.enabled, shareVisibility: nextShare.visibility, shareToken: nextShare.token }
        : trip
    )));
  }

  return (
    <div>
      <CatalogueIntro
        eyebrow={t('nav.myTrips')}
        title={t('trips.title')}
        subtitle={t('trips.subtitle')}
        action={<Link to="/planner" className="btn-primary"><Sparkles size={16} /> {t('trips.planNew')}<ArrowRight size={15} className="rtl:rotate-180" /></Link>}
      />
      <main className="page-shell py-10 sm:py-14">
        <div className="flex flex-wrap gap-2 border-b border-stone pb-5 dark:border-white/10" aria-label={t('trips.title')}>
          {TABS.map((value) => (
            <button
              key={value || 'all'}
              type="button"
              aria-pressed={tab === value}
              onClick={() => setTab(value)}
              className={`rounded-control px-4 py-2 text-sm font-medium transition-colors ${tab === value ? 'bg-charcoal-950 text-white dark:bg-white dark:text-charcoal-950' : 'text-charcoal-800/80 hover:bg-black/5 dark:text-ivory/80 dark:hover:bg-white/10'}`}
            >
              {value ? t(`trips.${value}`) : t('trips.all')}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {error && <ErrorState message={t('trips.loadError')} onRetry={load} />}
          {!error && !trips && <SkeletonGrid count={3} className="lg:grid-cols-2" />}
          {!error && trips && trips.length === 0 && (
            <EmptyState
              icon={MapPin}
              title={t('trips.noTitle')}
              description={t('trips.noBody')}
              action={<Link to="/planner" className="btn-primary"><Sparkles size={16} /> {t('trips.planCta')}</Link>}
            />
          )}
          {!error && trips && trips.length > 0 && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {trips.map((trip, index) => (
                <TripCard key={trip._id} trip={trip} index={index} onDelete={handleDelete} onShare={setShareTrip} />
              ))}
            </div>
          )}
        </div>
      </main>

      <ShareTripDialog
        trip={shareTrip}
        open={Boolean(shareTrip)}
        onClose={() => setShareTrip(null)}
        onUpdated={handleShareUpdated}
      />
    </div>
  );
}
