import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Bookmark, Clock, MapPin, Users, BadgeCheck, ArrowLeft } from 'lucide-react';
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
import { sceneForExperience, imageForExperience } from '../utils/scenes';

export default function ExperienceDetails() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const [experience, setExperience] = useState(null);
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
    setExperience(null);
    setError(false);
    api.get(`/experiences/${id}`).then(({ data }) => {
      if (active) setExperience(data.data);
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
      await api.post('/saved', { itemType: 'experience', itemId: experience._id, itemName: experience.title });
      toast.success(t('common.saved'));
    } catch {
      toast.error(t('details.saveError'));
    }
  }

  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState message={t('catalogue.experiencesLoadError')} /></div>;
  if (!experience) return <div className="mx-auto max-w-4xl space-y-3 px-4 py-16"><SkeletonLine className="h-80 w-full" /><SkeletonLine className="h-9 w-1/2" /></div>;

  const actualImages = experience.images || [];
  const fallbackImage = imageForExperience(experience);
  const heroImage = actualImages[0] || fallbackImage;
  const badges = [experience.category?.replace('-', ' '), experience.hostIsLocal && t('details.localHost')].filter(Boolean);
  const plannerDestination = experience.destination?._id || experience.destination;
  const activeLanguage = i18n.resolvedLanguage || 'en';
  const hasLocalizedSummary = Boolean(i18n.getResource(activeLanguage, 'translation', 'speech.experienceSummary'));
  const speechText = activeLanguage === 'en' || !hasLocalizedSummary
    ? `${experience.title}. ${experience.description}`
    : t('speech.experienceSummary', {
        name: experience.title,
        duration: experience.durationHours,
        location: experience.destinationName,
        host: experience.host,
        price: formatINR(experience.priceINR),
      });

  return (
    <div>
      <DetailHero
        title={experience.title}
        eyebrow={t('details.experienceEyebrow')}
        location={experience.destinationName}
        rating={experience.rating}
        reviewCount={experience.reviewCount}
        badges={badges}
        scene={sceneForExperience(experience)}
        image={heroImage}
        visualLabel={actualImages.length === 0 && fallbackImage ? t('details.destinationView') : ''}
        gallery={<PhotoGallery images={actualImages} title={experience.title} variant="hero" />}
      />

      <main className="page-shell py-10 sm:py-14">
        <Link to="/experiences" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-charcoal-800/80 hover:text-charcoal-700 dark:text-ivory/80 dark:hover:text-gold-300">
          <ArrowLeft size={15} className="rtl:rotate-180" aria-hidden="true" /> {t('nav.experiences')}
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="flex items-center gap-2 text-sm font-semibold"><MapPin size={16} aria-hidden="true" /> {experience.destinationName}</p>
              <button type="button" onClick={handleSave} className="btn-secondary"><Bookmark size={16} aria-hidden="true" /> {t('common.save')}</button>
            </div>

            <section className="mt-8" aria-labelledby="experience-about">
              <p className="eyebrow">{t('details.aboutExperience')}</p>
              <p className="editorial-copy mt-4 !max-w-none whitespace-pre-line">{experience.description}</p>
              <ReadAloud text={speechText} language={hasLocalizedSummary ? activeLanguage : 'en'} className="mt-3" />
            </section>

            <section className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label={t('details.experienceDetails')}>
              <div className="card !p-5"><Clock size={18} className="text-charcoal-700" aria-hidden="true" /><p className="mt-3 text-xs uppercase tracking-wider opacity-55">{t('details.duration')}</p><p className="mt-1 font-display text-xl font-semibold">{experience.durationHours} {t('details.hours')}</p></div>
              <div className="card !p-5"><Users size={18} className="text-charcoal-700" aria-hidden="true" /><p className="mt-3 text-xs uppercase tracking-wider opacity-55">{t('details.groupSize')}</p><p className="mt-1 font-display text-xl font-semibold">{experience.groupSize}</p></div>
              <div className="card !p-5"><BadgeCheck size={18} className="text-sage-500" aria-hidden="true" /><p className="mt-3 text-xs uppercase tracking-wider opacity-55">{t('details.host')}</p><p className="mt-1 font-display text-xl font-semibold">{experience.host}</p></div>
            </section>

            {actualImages.length > 1 && (
              <section className="mt-10" aria-label={t('details.galleryTitle', { title: experience.title })}>
                <PhotoGallery images={actualImages} title={experience.title} />
              </section>
            )}

            <ReviewsSection itemType="experience" itemId={experience._id} />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <section className="card p-6">
              <p className="eyebrow">{t('common.budget')}</p>
              <p className="mt-3 font-display text-4xl font-semibold">{formatINR(experience.priceINR)}</p>
              <p className="mt-1 text-sm opacity-60">{t('common.perPerson')}</p>
              <div className="mt-6 flex flex-col gap-3">
                <BookingButton itemType="experience" itemId={experience._id} itemName={experience.title} amountINR={experience.priceINR} contactPhone={experience.contactPhone || experience.phone} paymentsConfigured={paymentsConfigured} />
                {plannerDestination && <Link to={`/planner?destinationId=${plannerDestination}&destinationName=${encodeURIComponent(experience.destinationName)}`} className="btn-secondary">{t('details.addToTrip')}</Link>}
              </div>
              <p className="mt-5 border-t border-stone pt-5 text-sm dark:border-white/10">{t('details.hostedBy', { name: experience.host })}</p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
