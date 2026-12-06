import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Star, MapPin, BadgeCheck, Phone } from 'lucide-react';
import Scene from '../visuals/Scene';
import { sceneForBusiness, imageForBusiness } from '../../utils/scenes';

export default function BusinessCard({ business, index = 0, action = null }) {
  const { t } = useTranslation();

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: (index % 6) * 0.05 }}
      className="card group overflow-hidden transition-shadow duration-300 hover:shadow-glass hover:shadow-navy-900/10 dark:hover:shadow-black/40"
    >
      <Scene scene={sceneForBusiness(business)} image={imageForBusiness(business)} className="h-44 w-full" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-1.5 font-display text-xl font-semibold leading-snug">
              {business.name}
              {business.verified && <BadgeCheck size={15} className="shrink-0 text-sage-500" aria-label={t('cards.verified')} />}
            </h3>
            <p className="mt-1 text-xs capitalize text-navy-900/65 dark:text-porcelain/55">{business.type?.replace('-', ' ')}</p>
          </div>
          <span className="flex shrink-0 items-center gap-1 text-sm text-brass-700 dark:text-brass-300"><Star size={13} fill="currentColor" aria-hidden="true" /> {business.rating?.toFixed(1)}</span>
        </div>
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-navy-900/70 dark:text-porcelain/70">{business.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-black/5 pt-4 text-xs text-navy-900/65 dark:border-white/10 dark:text-porcelain/55">
          <span className="flex items-center gap-1.5"><MapPin size={12} aria-hidden="true" /> {business.destinationName}</span>
          {business.contact?.phone && <span className="flex items-center gap-1.5"><Phone size={12} aria-hidden="true" /> {business.contact.phone}</span>}
        </div>
        {action && <div className="mt-4 border-t border-black/5 pt-4 dark:border-white/10">{action}</div>}
      </div>
    </motion.article>
  );
}
