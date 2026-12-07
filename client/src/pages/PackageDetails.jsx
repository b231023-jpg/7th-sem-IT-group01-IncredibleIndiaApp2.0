import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, Users } from 'lucide-react';
import api from '../services/api';
import { formatINR } from '../utils/constants';
import DetailHero from '../components/common/DetailHero';
import { SkeletonLine } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';
import BookingDialog from '../components/booking/BookingDialog';
import { sceneForDestination, imageForDestination } from '../utils/scenes';

export default function PackageDetails() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const [pkg, setPkg] = useState(null);
  const [error, setError] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setPkg(null);
    setError(false);
    api.get(`/packages/${slug}`)
      .then(({ data }) => { if (active) setPkg(data.data); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [slug]);

  if (error) {
    return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState message={t('packages.loadError')} /></div>;
  }

  if (!pkg) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-16">
        <SkeletonLine className="h-80 w-full" />
        <SkeletonLine className="h-9 w-1/2" />
        <SkeletonLine className="h-4 w-3/4" />
      </div>
    );
  }

  const firstDestination = pkg.destinations?.[0];
  const heroImage = pkg.images?.[0] || (firstDestination ? imageForDestination(firstDestination) : null);
  const states = [...new Set((pkg.destinations || []).map((destination) => destination.state).filter(Boolean))];
  const badges = [
    t('packages.days', { count: pkg.durationDays }),
    pkg.sampleData && t('packages.sample'),
  ].filter(Boolean);

  return (
    <div>
      <DetailHero
        title={pkg.title}
        eyebrow={t('packages.detailEyebrow')}
        location={states.join(' · ')}
        badges={badges}
        scene={sceneForDestination(firstDestination || {})}
        image={heroImage}
        visualLabel={!heroImage ? t('packages.visualFallback') : ''}
      />

      <div className="page-shell py-10 sm:py-14">
        <Link to="/packages" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-charcoal-800/80 hover:text-charcoal-700 dark:text-ivory/80 dark:hover:text-gold-300">
          <ArrowLeft size={15} className="rtl:rotate-180" aria-hidden="true" /> {t('packages.backToPackages')}
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
          <div className="min-w-0">
            {pkg.sampleData && (
              <p className="mb-5 rounded-control border border-gold-500/35 bg-gold-50 p-4 text-xs leading-5 text-charcoal-800/80 dark:bg-gold-500/10 dark:text-ivory/75">
                {t('packages.sampleNotice')}
              </p>
            )}

            <section aria-labelledby="package-about">
              <p className="eyebrow">{t('packages.aboutPackage')}</p>
              <p className="editorial-copy mt-3 !max-w-none whitespace-pre-line">{pkg.description}</p>
            </section>

            <section className="mt-10" aria-labelledby="package-destinations">
              <ScrollTitle as="h2" id="package-destinations" className="font-display text-3xl font-semibold">{t('packages.destinationsTitle')}</ScrollTitle>
              <div className="mt-4 flex flex-wrap gap-2">
                {(pkg.destinations || []).map((destination) => (
                  <Link key={destination._id} to={`/destination/${destination.slug}`} className="chip hover:border-gold-500">
                    <MapPin size={13} aria-hidden="true" /> {destination.name}, {destination.state}
                  </Link>
                ))}
              </div>
            </section>

            <section className="mt-10" aria-labelledby="package-itinerary">
              <ScrollTitle as="h2" id="package-itinerary" className="font-display text-3xl font-semibold">{t('packages.itineraryTitle')}</ScrollTitle>
              <ol className="mt-5 space-y-4">
                {(pkg.itinerary || []).map((day) => (
                  <li key={day.day} className="card p-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-charcoal-950 text-sm font-semibold text-white dark:bg-white dark:text-charcoal-950">
                        {day.day}
                      </span>
                      <h3 className="font-display text-xl font-semibold">{day.title}</h3>
                    </div>
                    {day.description && <p className="mt-3 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{day.description}</p>}
                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-charcoal-800/80 dark:text-ivory/80">
                      {day.stay && <span>{t('packages.stay', { stay: day.stay })}</span>}
                      {day.meals && <span>{t('packages.meals', { meals: day.meals })}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <section className="card p-6">
              <p className="eyebrow">{t('packages.fromPrice')}</p>
              <p className="mt-2 font-display text-4xl font-semibold">{formatINR(pkg.priceINR)}</p>
              <p className="mt-1 text-xs text-charcoal-800/80 dark:text-ivory/80">{t('packages.perPerson')}</p>
              <dl className="mt-5 space-y-3 border-t border-stone pt-5 text-sm dark:border-white/10">
                <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-1.5 opacity-60"><CalendarDays size={14} aria-hidden="true" /> {t('packages.duration')}</dt><dd className="font-semibold">{t('packages.days', { count: pkg.durationDays })}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-1.5 opacity-60"><MapPin size={14} aria-hidden="true" /> {t('packages.destinations')}</dt><dd className="text-end font-semibold">{pkg.destinations?.length || 0}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-1.5 opacity-60"><Users size={14} aria-hidden="true" /> {t('packages.travellers')}</dt><dd className="font-semibold">{t('packages.upTo30')}</dd></div>
              </dl>
              <button type="button" onClick={() => setBookingOpen(true)} className="btn-primary mt-6 w-full">
                <CheckCircle2 size={16} aria-hidden="true" /> {t('packages.bookCta')}
              </button>
              <p className="mt-3 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">{t('packages.serverPriceNote')}</p>
            </section>
          </aside>
        </div>
      </div>

      <BookingDialog open={bookingOpen} onClose={() => setBookingOpen(false)} mode="package" item={pkg} />
    </div>
  );
}
