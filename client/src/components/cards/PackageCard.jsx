import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarDays, MapPin, Users } from 'lucide-react';
import { formatINR } from '../../utils/constants';
import Scene from '../visuals/Scene';
import { sceneForDestination, imageForDestination } from '../../utils/scenes';

export default function PackageCard({ pkg }) {
  const { t } = useTranslation();
  const firstDestination = pkg.destinations?.[0];
  const image = pkg.images?.[0] || (firstDestination ? imageForDestination(firstDestination) : null);

  return (
    <article
      className="card group overflow-hidden"
    >
      <Link to={`/packages/${pkg.slug}`} aria-label={pkg.title}>
        <Scene scene={sceneForDestination(firstDestination || {})} image={image} className="h-48 w-full">
          <div className="absolute inset-0 flex items-end justify-between gap-3 p-4">
            <span className="chip !border-white/30 !bg-charcoal-950/85 !text-white backdrop-blur-sm">
              <CalendarDays size={12} aria-hidden="true" /> {t('packages.days', { count: pkg.durationDays })}
            </span>
            {pkg.sampleData && (
              <span className="chip !border-gold-300/50 !bg-gold-500/90 !text-charcoal-950">{t('packages.sample')}</span>
            )}
          </div>
        </Scene>
      </Link>
      <div className="p-5">
        <Link to={`/packages/${pkg.slug}`}>
          <h3 className="font-display text-xl font-semibold leading-snug">{pkg.title}</h3>
        </Link>
        {pkg.destinations?.length > 0 && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-charcoal-800/80 dark:text-ivory/80">
            <MapPin size={12} aria-hidden="true" /> {pkg.destinations.map((destination) => destination.name).join(' · ')}
          </p>
        )}
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{pkg.description}</p>
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-stone pt-4 dark:border-white/10">
          <div>
            <p className="font-display text-xl font-semibold">{formatINR(pkg.priceINR)}</p>
            <p className="text-[11px] text-charcoal-800/80 dark:text-ivory/80">{t('packages.perPerson')}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-700 dark:text-gold-300">
            <Users size={12} aria-hidden="true" /> {t('packages.viewDetails')}
          </span>
        </div>
      </div>
    </article>
  );
}
