import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Bookmark, Wallet, Sparkles, ArrowRight, CalendarDays, Pencil } from 'lucide-react';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import { formatINR } from '../utils/constants';
import DestinationCard from '../components/cards/DestinationCard';
import { SkeletonGrid, SkeletonLine } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';
import CatalogueIntro from '../components/common/CatalogueIntro';

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [trips, setTrips] = useState(null);
  const [saved, setSaved] = useState(null);
  const [recommended, setRecommended] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    try {
      const [tripsRes, savedRes, recRes] = await Promise.all([
        api.get('/trips'),
        api.get('/saved'),
        api.post('/ai/recommend', {
          interests: user?.interests || [],
          budgetTier: user?.budgetPreference || 'moderate',
          limit: 3,
        }),
      ]);
      setTrips(tripsRes.data.data);
      setSaved(savedRes.data.data);
      setRecommended(recRes.data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const upcomingTrip = trips?.find((trip) => trip.status === 'upcoming');
  const totalBudget = trips?.reduce((sum, trip) => sum + (trip.estimatedTotalCostINR || 0), 0) || 0;
  const firstName = user?.name?.trim().split(/\s+/)[0] || t('dashboard.traveller');

  return (
    <div>
      <CatalogueIntro
        eyebrow={t('dashboard.eyebrow')}
        title={t('dashboard.welcome', { name: firstName })}
        subtitle={t('dashboard.subtitle')}
        action={<Link to="/planner" className="btn-primary"><Sparkles size={16} /> {t('dashboard.planCta')}<ArrowRight size={15} className="rtl:rotate-180" /></Link>}
      />

      <main className="py-2">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={MapPin} label={t('dashboard.statsTrips')} value={trips?.length ?? '—'} />
          <StatCard icon={Bookmark} label={t('dashboard.statsSaved')} value={saved?.length ?? '—'} />
          <StatCard icon={CalendarDays} label={t('dashboard.statsUpcoming')} value={trips?.filter((trip) => trip.status === 'upcoming').length ?? '—'} />
          <StatCard icon={Wallet} label={t('dashboard.statsBudget')} value={trips ? formatINR(totalBudget) : '—'} />
        </div>

        {error && <div className="mt-8"><ErrorState message={t('dashboard.loadError')} onRetry={load} /></div>}

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="overflow-hidden rounded-card bg-navy-950 p-6 text-white sm:p-7">
            <p className="eyebrow !text-brass-300">{t('dashboard.upcomingEyebrow')}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">{t('dashboard.upcomingTitle')}</h2>
            {!trips && <SkeletonLine className="mt-5 h-20 bg-white/10" />}
            {trips && !upcomingTrip && (
              <div className="mt-5">
                <p className="text-sm leading-6 text-porcelain/65">{t('dashboard.upcomingEmptyBody')}</p>
                <Link to="/planner" className="btn-primary mt-5"><Sparkles size={15} /> {t('dashboard.planCta')}</Link>
              </div>
            )}
            {upcomingTrip && (
              <div className="mt-5 border-t border-white/10 pt-5">
                <h3 className="font-display text-xl font-semibold">{upcomingTrip.title}</h3>
                <p className="mt-2 text-sm text-porcelain/65">{upcomingTrip.destinationName} · {t('dashboard.daysCount', { count: upcomingTrip.itinerary?.length || 0 })} · {formatINR(upcomingTrip.estimatedTotalCostINR)}</p>
                <Link to={`/trip/${upcomingTrip._id}`} className="btn-secondary mt-5 !border-white/20 !bg-white/10 !text-white hover:!bg-white/15">{t('trips.view')}<ArrowRight size={14} className="rtl:rotate-180" /></Link>
              </div>
            )}
          </section>

          <section className="rounded-card border border-black/[0.07] bg-white p-6 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">{t('dashboard.profileTitle')}</h2>
              <Link to="/profile" aria-label={t('dashboard.editProfile')} className="text-sage-700 hover:text-navy-950 dark:text-sage-200"><Pencil size={16} /></Link>
            </div>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-3"><dt className="text-navy-800/70 dark:text-porcelain/55">{t('dashboard.budgetPreference')}</dt><dd className="font-medium">{user?.budgetPreference ? t(`planner.budgetTiers.${user.budgetPreference}.label`) : '—'}</dd></div>
              <div className="flex items-center justify-between gap-3"><dt className="text-navy-800/70 dark:text-porcelain/55">{t('dashboard.travelStyle')}</dt><dd className="font-medium">{user?.travelStyle ? t(`planner.travelStyles.${user.travelStyle}`) : '—'}</dd></div>
              <div><dt className="text-navy-800/70 dark:text-porcelain/55">{t('dashboard.interests')}</dt><dd className="mt-2 flex flex-wrap gap-1.5">{(user?.interests || []).length ? user.interests.map((interest) => <span key={interest} className="rounded-control bg-mist px-2.5 py-1 text-xs dark:bg-white/10">{t(`interests.${interest}`, { defaultValue: interest })}</span>) : <span className="text-navy-800/70 dark:text-porcelain/50">—</span>}</dd></div>
            </dl>
            <Link to="/profile" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sage-700 hover:underline dark:text-sage-200">{t('dashboard.editProfile')}<ArrowRight size={14} className="rtl:rotate-180" /></Link>
          </section>
        </div>

        <section className="mt-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="eyebrow">{t('dashboard.recommendationsEyebrow')}</p><h2 className="mt-2 font-display text-2xl font-semibold">{t('dashboard.recommendationsTitle')}</h2></div>
            <Link to="/explore" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-sage-700 hover:underline dark:text-sage-200">{t('dashboard.exploreMore')}<ArrowRight size={14} className="rtl:rotate-180" /></Link>
          </div>
          {!error && !recommended && <SkeletonGrid count={3} className="lg:grid-cols-3" />}
          {!error && recommended && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.map((recommendation, index) => (
                <DestinationCard
                  key={recommendation.destination._id}
                  destination={recommendation.destination}
                  reason={recommendation.reasons?.[0]}
                  index={index}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-card border border-black/[0.07] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-control bg-mist text-sage-700 dark:bg-white/10 dark:text-sage-200"><Icon size={17} /></span>
      <p className="mt-4 font-display text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs leading-5 text-navy-800/70 dark:text-porcelain/50">{label}</p>
    </div>
  );
}
