import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, Users, Wallet, MapPin, ArrowRight, Trash2, Share2 } from 'lucide-react';
import { formatINR } from '../../utils/constants';

const STATUS_STYLES = {
  upcoming: 'bg-mist text-navy-900 dark:bg-white/10 dark:text-porcelain',
  completed: 'bg-sage-100 text-sage-800 dark:bg-sage-500/15 dark:text-sage-200',
  cancelled: 'bg-danger-50 text-danger-700 dark:bg-danger-500/10 dark:text-danger-300',
};

export default function TripCard({ trip, index = 0, onDelete, onShare }) {
  const { t, i18n } = useTranslation();
  const reducedMotion = useReducedMotion();

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: (index % 6) * 0.04 }}
      className="card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">{trip.title}</h2>
        <span className={`shrink-0 rounded-control px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${STATUS_STYLES[trip.status] || 'bg-black/5 text-navy-800 dark:bg-white/10 dark:text-porcelain'}`}>
          {t(`status.${trip.status}`, { defaultValue: trip.status })}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-navy-800/65 dark:text-porcelain/65">
        <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {trip.destinationName}</span>
        {trip.startDate && (
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={14} /> {new Date(trip.startDate).toLocaleDateString(i18n.resolvedLanguage || 'en', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5"><Users size={14} /> {t('trips.travelers', { count: trip.travelers })}</span>
        <span className="inline-flex items-center gap-1.5"><Wallet size={14} /> {formatINR(trip.estimatedTotalCostINR)}</span>
        {trip.shareEnabled && trip.shareVisibility === 'link' && (
          <span className="inline-flex items-center gap-1.5 rounded-control bg-sage-100 px-2 py-0.5 text-xs font-semibold text-sage-800 dark:bg-sage-500/15 dark:text-sage-200">
            <Share2 size={12} aria-hidden="true" /> {t('trips.shared')}
          </span>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-black/[0.07] pt-4 dark:border-white/10">
        <Link to={`/trip/${trip._id}`} className="btn-secondary !px-4 !py-2 text-sm">
          {t('trips.view')}<ArrowRight size={14} className="rtl:rotate-180" />
        </Link>
        {onShare && (
          <button type="button" onClick={() => onShare(trip)} className="btn-ghost !px-4 !py-2 text-sm">
            <Share2 size={14} /> {t('common.share')}
          </button>
        )}
        {onDelete && (
          <button type="button" onClick={() => onDelete(trip._id)} className="btn-ghost !px-4 !py-2 text-sm text-danger-700 dark:text-danger-300" aria-label={`${t('common.delete')}: ${trip.title}`}>
            <Trash2 size={14} /> {t('common.delete')}
          </button>
        )}
      </div>
    </motion.article>
  );
}
