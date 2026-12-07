import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Bookmark, Leaf, MapPin, Info, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import { formatINR } from '../utils/constants';
import { SkeletonLine } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';
import ReadAloud from '../components/common/ReadAloud';
import BookingButton from '../components/common/BookingButton';
import DetailHero from '../components/common/DetailHero';
import PhotoGallery from '../components/common/PhotoGallery';
import ReviewsSection from '../components/ReviewsSection';
import { sceneForHotel, imageForHotel } from '../utils/scenes';

export default function HotelDetails() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState(false);
  const { token } = useAuthStore();
  const [paymentsConfigured, setPaymentsConfigured] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/payments/status').then(({ data }) => {
      if (active) setPaymentsConfigured(Boolean(data.configured));
    }).catch(() => {
      if (active) setPaymentsConfigured(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setHotel(null);
    setError(false);
    api.get(`/hotels/${id}`).then(({ data }) => {
      if (active) setHotel(data.data);
    }).catch(() => {
      if (active) setError(true);
    });
    return () => { active = false; };
  }, [id]);

  async function handleSave() {
    if (!token) {
      toast.error(t('details.saveLogin'));
      return;
    }
    try {
      await api.post('/saved', { itemType: 'hotel', itemId: hotel._id, itemName: hotel.name });
      toast.success(t('common.saved'));
    } catch {
      toast.error(t('details.saveError'));
    }
  }

  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState message={t('catalogue.hotelsLoadError')} /></div>;
  if (!hotel) return <div className="mx-auto max-w-4xl space-y-3 px-4 py-16"><SkeletonLine className="h-80 w-full" /><SkeletonLine className="h-9 w-1/2" /></div>;

  const actualImages = hotel.images || [];
  const fallbackImage = imageForHotel(hotel);
  const heroImage = actualImages[0] || fallbackImage;
  const badges = [hotel.isEcoFriendly && t('details.ecoFriendly'), hotel.isLocalBusiness && t('details.localBusiness')].filter(Boolean);
  const plannerDestination = hotel.destination?._id || hotel.destination;
  const activeLanguage = i18n.resolvedLanguage || 'en';
  const hasLocalizedSummary = Boolean(i18n.getResource(activeLanguage, 'translation', 'speech.hotelSummary'));
  const speechText = activeLanguage === 'en' || !hasLocalizedSummary
    ? `${hotel.name}. ${hotel.description || t('details.noDescription')}`
    : t('speech.hotelSummary', {
        name: hotel.name,
        location: hotel.destinationName,
        price: formatINR(hotel.pricePerNightINR),
      });

  return (
    <div>
      <DetailHero
        title={hotel.name}
        eyebrow={t('details.hotelEyebrow')}
        location={hotel.destinationName}
        rating={hotel.rating}
        reviewCount={hotel.reviewCount}
        badges={badges}
        scene={sceneForHotel(hotel)}
        image={heroImage}
        visualLabel={actualImages.length === 0 && fallbackImage ? t('details.destinationView') : ''}
        gallery={<PhotoGallery images={actualImages} title={hotel.name} variant="hero" />}
      />

      <main className="page-shell py-10 sm:py-14">
        <Link to="/hotels" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-charcoal-800/80 hover:text-charcoal-700 dark:text-ivory/80 dark:hover:text-gold-300">
          <ArrowLeft size={15} className="rtl:rotate-180" aria-hidden="true" /> {t('nav.hotels')}
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="flex items-center gap-2 text-sm font-semibold"><MapPin size={16} aria-hidden="true" /> {hotel.destinationName}</p>
              <button type="button" onClick={handleSave} className="btn-secondary"><Bookmark size={16} aria-hidden="true" /> {t('common.save')}</button>
            </div>

            <section className="mt-8" aria-labelledby="hotel-about">
              <p className="eyebrow">{t('details.aboutStay')}</p>
              <p className="editorial-copy mt-4 !max-w-none whitespace-pre-line">{hotel.description || t('details.noDescription')}</p>
              <ReadAloud text={speechText} language={hasLocalizedSummary ? activeLanguage : 'en'} className="mt-3" />
            </section>

            {hotel.amenities?.length > 0 && (
              <section className="mt-9" aria-labelledby="amenities-title">
                <ScrollTitle as="h2" id="amenities-title" className="font-display text-2xl font-semibold">{t('details.amenities')}</ScrollTitle>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {hotel.amenities.map((amenity) => <li key={amenity} className="card !p-4 flex items-center gap-3 text-sm"><ShieldCheck size={15} className="shrink-0 text-sage-500" aria-hidden="true" /> {amenity}</li>)}
                </ul>
              </section>
            )}

            {actualImages.length > 1 && (
              <section className="mt-10" aria-label={t('details.galleryTitle', { title: hotel.name })}>
                <PhotoGallery images={actualImages} title={hotel.name} />
              </section>
            )}

            <ReviewsSection itemType="hotel" itemId={hotel._id} />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <section className="card p-6">
              <p className="eyebrow">{t('common.budget')}</p>
              <p className="mt-3 font-display text-4xl font-semibold">{formatINR(hotel.pricePerNightINR)}</p>
              <p className="mt-1 text-sm opacity-60">{t('details.perNightBeforeTaxes')}</p>
              <div className="mt-6 flex flex-col gap-3">
                <BookingButton itemType="hotel" itemId={hotel._id} itemName={hotel.name} amountINR={hotel.pricePerNightINR} contactPhone={hotel.contactPhone || hotel.phone} paymentsConfigured={paymentsConfigured} />
                {plannerDestination && <Link to={`/planner?destinationId=${plannerDestination}&destinationName=${encodeURIComponent(hotel.destinationName)}`} className="btn-secondary">{t('details.planTrip')}</Link>}
              </div>
              {hotel.isEcoFriendly && <p className="mt-5 flex items-center gap-2 border-t border-stone pt-5 text-sm font-semibold text-charcoal-700 dark:border-white/10 dark:text-sage-300"><Leaf size={16} aria-hidden="true" /> {t('details.ecoFriendly')}</p>}
            </section>

            {!hotel.realTimeAvailabilityIntegrated && (
              <p className="flex items-start gap-2 rounded-card bg-charcoal-100 p-4 text-xs leading-5 text-charcoal-800/80 dark:bg-white/5 dark:text-ivory/80">
                <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {t('details.availabilityNotice')}
              </p>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
