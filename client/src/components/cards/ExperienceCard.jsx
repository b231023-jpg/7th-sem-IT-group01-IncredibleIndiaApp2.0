import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Star, Clock, MapPin, ArrowUpRight } from 'lucide-react';
import { formatINR } from '../../utils/constants';
import Scene from '../visuals/Scene';
import { sceneForExperience, imageForExperience } from '../../utils/scenes';

export default function ExperienceCard({ experience }) {
  const { t } = useTranslation();

  return (
    <article
      className="card group overflow-hidden transition-shadow duration-300 hover:shadow-glass hover:shadow-charcoal-900/10 dark:hover:shadow-black/40"
    >
      <Link to={`/experience/${experience._id}`} className="block">
        <div className="relative">
          <Scene scene={sceneForExperience(experience)} image={experience.images?.[0] || imageForExperience(experience)} className="h-48 w-full">
            <span className="chip absolute start-3 top-3 !border-white/30 !bg-charcoal-950/85 capitalize !text-white backdrop-blur-sm">{experience.category?.replace('-', ' ')}</span>
            <span className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-950/85 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"><ArrowUpRight size={15} aria-hidden="true" /></span>
          </Scene>
        </div>
        <div className="p-5">
          <h3 className="font-display text-xl font-semibold leading-snug">{experience.title}</h3>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-charcoal-800/80 dark:text-ivory/80"><MapPin size={12} aria-hidden="true" /> {experience.destinationName}</p>
          <div className="mt-4 flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-1.5 text-charcoal-800/80 dark:text-ivory/80"><Clock size={13} aria-hidden="true" /> {experience.durationHours}{t('details.hours')}</span>
            <span className="flex items-center gap-1 text-charcoal-700 dark:text-gold-300"><Star size={13} fill="currentColor" aria-hidden="true" /> {experience.rating?.toFixed(1)}</span>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-stone pt-4 dark:border-white/10">
            <span className="font-display text-2xl font-semibold">{formatINR(experience.priceINR)}</span>
            <span className="truncate text-xs text-charcoal-800/80 dark:text-ivory/80">{t('details.hostedBy', { name: experience.host })}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
