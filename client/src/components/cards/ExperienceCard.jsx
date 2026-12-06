import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Star, Clock, MapPin, ArrowUpRight } from 'lucide-react';
import { formatINR } from '../../utils/constants';
import Scene from '../visuals/Scene';
import { sceneForExperience, imageForExperience } from '../../utils/scenes';

export default function ExperienceCard({ experience, index = 0 }) {
  const { t } = useTranslation();

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: (index % 6) * 0.05 }}
      className="card group overflow-hidden transition-shadow duration-300 hover:shadow-glass hover:shadow-navy-900/10 dark:hover:shadow-black/40"
    >
      <Link to={`/experience/${experience._id}`} className="block">
        <div className="relative">
          <Scene scene={sceneForExperience(experience)} image={experience.images?.[0] || imageForExperience(experience)} className="h-48 w-full">
            <span className="chip absolute start-3 top-3 !border-white/30 !bg-navy-950/30 capitalize !text-white backdrop-blur-sm">{experience.category?.replace('-', ' ')}</span>
            <span className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/30 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"><ArrowUpRight size={15} aria-hidden="true" /></span>
          </Scene>
        </div>
        <div className="p-5">
          <h3 className="font-display text-xl font-semibold leading-snug">{experience.title}</h3>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-navy-900/65 dark:text-porcelain/60"><MapPin size={12} aria-hidden="true" /> {experience.destinationName}</p>
          <div className="mt-4 flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-1.5 text-navy-900/70 dark:text-porcelain/70"><Clock size={13} aria-hidden="true" /> {experience.durationHours}{t('details.hours')}</span>
            <span className="flex items-center gap-1 text-brass-700 dark:text-brass-300"><Star size={13} fill="currentColor" aria-hidden="true" /> {experience.rating?.toFixed(1)}</span>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-black/5 pt-4 dark:border-white/10">
            <span className="font-display text-2xl font-semibold">{formatINR(experience.priceINR)}</span>
            <span className="truncate text-xs text-navy-900/65 dark:text-porcelain/55">{t('details.hostedBy', { name: experience.host })}</span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
