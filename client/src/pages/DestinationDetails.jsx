import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Bookmark, Share2, Leaf, ShieldAlert, Sun, CloudRain, Snowflake, Accessibility, ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import { formatINR } from '../utils/constants';
import { SkeletonLine } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';
import ReadAloud from '../components/common/ReadAloud';
import DetailHero from '../components/common/DetailHero';
import PhotoGallery from '../components/common/PhotoGallery';
import HotelCard from '../components/cards/HotelCard';
import ExperienceCard from '../components/cards/ExperienceCard';
import LiveTravelPanel from '../components/LiveTravelPanel';
import DestinationMap from '../components/destination/DestinationMap';
import ExternalBookingLinks from '../components/destination/ExternalBookingLinks';
import ReviewsSection from '../components/ReviewsSection';
import { sceneForDestination, imageForDestination } from '../utils/scenes';

export default function DestinationDetails() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const [destination, setDestination] = useState(null);
  const [hiddenGemAlternative, setHiddenGemAlternative] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [error, setError] = useState(false);
  const { token } = useAuthStore();

  useEffect(() => {
    let active = true;
    setDestination(null);
    setError(false);
    (async () => {
      try {
        const { data } = await api.get(`/destinations/${id}`);
        if (!active) return;
        setDestination(data.data);
        setHiddenGemAlternative(data.hiddenGemAlternative);
        const [hRes, eRes] = await Promise.all([
          api.get('/hotels', { params: { destination: data.data._id, limit: 3 } }),
          api.get('/experiences', { params: { destination: data.data._id, limit: 3 } }),
        ]);
        if (!active) return;
        setHotels(hRes.data.data);
        setExperiences(eRes.data.data);
      } catch {
        if (active) setError(true);
      }
    })();
    return () => { active = false; };
  }, [id]);

  async function handleSave() {
    if (!token) {
      toast.error(t('details.saveLogin'));
      return;
    }
    try {
      await api.post('/saved', { itemType: 'destination', itemId: destination._id, itemName: destination.name });
      toast.success(t('common.saved'));
    } catch {
      toast.error(t('details.saveError'));
    }
  }

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: destination.name, text: destination.shortDescription || destination.description, url });
        return;
      } catch (shareError) {
        if (shareError.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('details.shareSuccess'));
    } catch {
      toast.error(t('details.shareError'));
    }
  }

  if (error) {
    return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState message={t('catalogue.loadError')} /></div>;
  }

  if (!destination) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-16">
        <SkeletonLine className="h-80 w-full" />
        <SkeletonLine className="h-9 w-1/2" />
        <SkeletonLine className="h-4 w-3/4" />
      </div>
    );
  }

  const heroImage = destination.heroImage || imageForDestination(destination);
  const activeLanguage = i18n.resolvedLanguage || 'en';
  const hasLocalizedSummary = Boolean(i18n.getResource(activeLanguage, 'translation', 'speech.destinationSummary'));
  const speechText = activeLanguage === 'en' || !hasLocalizedSummary
    ? `${destination.name}. ${destination.description}`
    : t('speech.destinationSummary', {
        name: destination.name,
        state: destination.state,
        budget: t(`common.${destination.budgetLevel}`),
        seasons: destination.bestSeason?.map((season) => t(`details.${season}`)).join(', ') || t('catalogue.anySeason'),
        cost: formatINR(destination.avgCostPerDayINR),
      });
  const galleryImages = [heroImage, ...(destination.images || []), ...(destination.attractions || []).map((attraction) => attraction.image)].filter(Boolean);
  const badges = [
    destination.isHiddenGem && t('common.hiddenGem'),
    destination.isTrending && t('common.trending'),
  ].filter(Boolean);

  return (
    <div>
      <DetailHero
        title={destination.name}
        eyebrow={t('details.destinationEyebrow')}
        location={destination.state}
        rating={destination.rating}
        reviewCount={destination.reviewCount}
        badges={badges}
        scene={sceneForDestination(destination)}
        image={heroImage}
        visualLabel={!destination.heroImage && heroImage ? t('details.destinationView') : ''}
        gallery={<PhotoGallery images={galleryImages} title={destination.name} variant="hero" />}
      />

      <div className="page-shell py-10 sm:py-14">
        <Link to="/explore" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-charcoal-800/80 hover:text-charcoal-700 dark:text-ivory/80 dark:hover:text-gold-300">
          <ArrowLeft size={15} className="rtl:rotate-180" aria-hidden="true" /> {t('nav.explore')}
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-3">
              <Link to={`/planner?destinationId=${destination._id}&destinationName=${encodeURIComponent(destination.name)}`} className="btn-primary">
                {t('details.planTrip')}
              </Link>
              <button type="button" onClick={handleSave} className="btn-secondary"><Bookmark size={16} aria-hidden="true" /> {t('common.save')}</button>
              <button type="button" onClick={handleShare} className="btn-ghost"><Share2 size={16} aria-hidden="true" /> {t('common.share')}</button>
            </div>

            <section className="mt-9" aria-labelledby="destination-about">
              <p className="eyebrow">{t('details.aboutDestination')}</p>
              <p className="editorial-copy mt-4 !max-w-none whitespace-pre-line">{destination.description}</p>
              <ReadAloud text={speechText} language={hasLocalizedSummary ? activeLanguage : 'en'} className="mt-3" />
              {(destination.tags?.length > 0 || destination.interests?.length > 0) && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {[...new Set([...(destination.tags || []), ...(destination.interests || [])])].map((tag) => <span key={tag} className="chip capitalize">{tag}</span>)}
                </div>
              )}
            </section>

            {hiddenGemAlternative && (
              <aside className="mt-8 rounded-card border border-sage-500/30 bg-sage-50 p-5 dark:bg-sage-500/10">
                <p className="flex items-center gap-2 text-sm font-semibold text-charcoal-700 dark:text-sage-300"><Leaf size={16} aria-hidden="true" /> {t('details.quieterAlternative')}</p>
                <p className="mt-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">
                  {t('details.quieterAlternativeBody', { destination: destination.name, alternative: hiddenGemAlternative.name })}
                </p>
                <Link to={`/destination/${hiddenGemAlternative.slug}`} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-charcoal-700 underline dark:text-sage-300">
                  {t('details.exploreAlternative', { name: hiddenGemAlternative.name })}
                </Link>
              </aside>
            )}

            {destination.attractions?.length > 0 && (
              <section className="mt-12" aria-labelledby="attractions-title">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="eyebrow">{destination.name}</p>
                    <ScrollTitle as="h2" id="attractions-title" className="mt-2 font-display text-3xl font-semibold">{t('details.topAttractions')}</ScrollTitle>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {destination.attractions.map((attraction) => (
                    <article key={attraction.name} className="card overflow-hidden">
                      {attraction.image && <img src={attraction.image} alt={attraction.name} loading="lazy" className="h-40 w-full object-cover" />}
                      <div className="p-5">
                        <h3 className="font-display text-xl font-semibold">{attraction.name}</h3>
                        <p className="mt-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{attraction.description}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {Number.isFinite(destination.latitude) && Number.isFinite(destination.longitude) && (
              <div className="mt-12">
                <DestinationMap
                  name={destination.name}
                  state={destination.state}
                  latitude={destination.latitude}
                  longitude={destination.longitude}
                />
              </div>
            )}

            {hotels.length > 0 && (
              <section className="mt-12" aria-labelledby="stays-title">
                <div className="flex items-center justify-between gap-4">
                  <ScrollTitle as="h2" id="stays-title" className="font-display text-3xl font-semibold">{t('details.whereToStay')}</ScrollTitle>
                  <Link to={`/hotels?destination=${destination._id}`} className="text-sm font-semibold text-charcoal-700 underline underline-offset-4 dark:text-gold-300">{t('common.viewAll')}</Link>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {hotels.map((hotel, index) => <HotelCard key={hotel._id} hotel={hotel} index={index} />)}
                </div>
              </section>
            )}

            {experiences.length > 0 && (
              <section className="mt-12" aria-labelledby="experiences-title">
                <div className="flex items-center justify-between gap-4">
                  <ScrollTitle as="h2" id="experiences-title" className="font-display text-3xl font-semibold">{t('details.localExperiences')}</ScrollTitle>
                  <Link to={`/experiences?destination=${destination._id}`} className="text-sm font-semibold text-charcoal-700 underline underline-offset-4 dark:text-gold-300">{t('common.viewAll')}</Link>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {experiences.map((experience, index) => <ExperienceCard key={experience._id} experience={experience} index={index} />)}
                </div>
              </section>
            )}

            <div className="mt-12">
              <ExternalBookingLinks destinationName={destination.name} />
            </div>

            <ReviewsSection itemType="destination" itemId={destination._id} />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <section className="card p-6">
              <ScrollTitle as="h2" className="font-display text-2xl font-semibold">{t('details.tripEssentials')}</ScrollTitle>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4"><dt className="text-charcoal-800/80 dark:text-ivory/80">{t('details.averageCost')}</dt><dd className="font-semibold">{formatINR(destination.avgCostPerDayINR)}</dd></div>
                <div className="flex items-center justify-between gap-4"><dt className="text-charcoal-800/80 dark:text-ivory/80">{t('common.budget')}</dt><dd className="font-semibold capitalize">{t(`common.${destination.budgetLevel}`)}</dd></div>
                <div className="flex items-start justify-between gap-4"><dt className="text-charcoal-800/80 dark:text-ivory/80">{t('details.bestSeason')}</dt><dd className="text-end font-semibold capitalize">{destination.bestSeason?.join(', ')}</dd></div>
              </dl>
            </section>

            {(destination.weather?.summer || destination.weather?.monsoon || destination.weather?.winter) && (
              <section className="card p-6">
                <ScrollTitle as="h2" className="font-display text-2xl font-semibold">{t('details.seasonalGuidance')}</ScrollTitle>
                <div className="mt-4 space-y-3 text-sm">
                  <p className="flex items-start gap-2"><Sun size={15} className="mt-0.5 shrink-0 text-charcoal-700" /><span><strong>{t('details.summer')}:</strong> {destination.weather?.summer}</span></p>
                  <p className="flex items-start gap-2"><CloudRain size={15} className="mt-0.5 shrink-0 text-charcoal-600" /><span><strong>{t('details.monsoon')}:</strong> {destination.weather?.monsoon}</span></p>
                  <p className="flex items-start gap-2"><Snowflake size={15} className="mt-0.5 shrink-0 text-sage-500" /><span><strong>{t('details.winter')}:</strong> {destination.weather?.winter}</span></p>
                </div>
              </section>
            )}

            <LiveTravelPanel destination={destination} />

            {destination.sustainability && (
              <section className="card p-6">
                <ScrollTitle as="h2" className="flex items-center gap-2 font-display text-2xl font-semibold"><Leaf size={18} className="text-sage-500" aria-hidden="true" /> {t('details.sustainabilityScore')}</ScrollTitle>
                <div className="mt-3 flex items-baseline gap-1"><span className="font-display text-4xl font-semibold text-charcoal-700 dark:text-sage-300">{destination.sustainability.score}</span><span className="text-sm opacity-50">/100</span></div>
                <div className="mt-4 space-y-3">
                  {['environment', 'localEconomy', 'crowdManagement', 'waste', 'transport'].map((key) => (
                    <div key={key}>
                      <div className="flex justify-between text-xs capitalize opacity-65"><span>{key.replace(/([A-Z])/g, ' $1')}</span><span>{destination.sustainability[key]}</span></div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10"><div className="h-full rounded-full bg-sage-500" style={{ width: `${destination.sustainability[key]}%` }} /></div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {destination.safetyNotes && (
              <section className="rounded-card border border-gold-500/25 bg-gold-50 p-6 dark:bg-gold-500/10">
                <ScrollTitle as="h2" className="flex items-center gap-2 font-display text-2xl font-semibold"><ShieldAlert size={18} className="text-charcoal-700" aria-hidden="true" /> {t('details.safetyNote')}</ScrollTitle>
                <p className="mt-3 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{destination.safetyNotes}</p>
              </section>
            )}

            {destination.accessibility && (
              <section className="card p-6">
                <ScrollTitle as="h2" className="flex items-center gap-2 font-display text-2xl font-semibold"><Accessibility size={18} aria-hidden="true" /> {t('details.accessibility')}</ScrollTitle>
                <p className="mt-3 text-sm font-medium">{destination.accessibility.wheelchairFriendly ? t('details.wheelchairFriendly') : t('details.limitedWheelchairAccess')}</p>
                {destination.accessibility.notes && <p className="mt-2 text-sm leading-6 opacity-65">{destination.accessibility.notes}</p>}
                <p className="mt-3 text-xs leading-5 opacity-50">{t('details.accessibilityDisclaimer')}</p>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
