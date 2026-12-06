import { useTranslation } from 'react-i18next';
import { Clock } from 'lucide-react';
import { formatINR } from '../../utils/constants';

const SLOTS = ['morning', 'afternoon', 'evening'];

/**
 * Read-only itinerary timeline used by both the owner's trip page and the
 * public shared-trip page, so both stay visually and structurally identical.
 */
export default function ItineraryTimeline({ trip }) {
  const { t } = useTranslation();

  return (
    <div className="mt-6 space-y-4">
      {(trip.itinerary || []).map((day) => (
        <article key={day.day} className="card p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold">
              {t('itinerary.day', { day: day.day })}
            </h2>
            {day.estimatedDistanceKm !== undefined && (
              <span className="text-xs text-navy-800/70 dark:text-porcelain/50">
                ~{day.estimatedDistanceKm} km
              </span>
            )}
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SLOTS.map((slot) => {
              const activity = day[slot] || {};
              return (
                <div key={slot} className="rounded-control bg-porcelain p-4 dark:bg-white/[0.06]">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sage-700 dark:text-sage-300">
                    <Clock size={12} aria-hidden="true" /> {t(`itinerary.${slot}`)}
                  </p>
                  <p className="mt-2 text-sm font-semibold">{activity.title}</p>
                  {activity.description && (
                    <p className="mt-1 text-xs leading-5 text-navy-800/65 dark:text-porcelain/65">
                      {activity.description}
                    </p>
                  )}
                  {activity.cost !== undefined && (
                    <p className="mt-2 text-xs font-medium">{formatINR(activity.cost)}</p>
                  )}
                </div>
              );
            })}
          </div>
          {day.localTip && (
            <p className="mt-4 rounded-control bg-sage-50 p-3 text-xs leading-5 text-sage-800 dark:bg-sage-500/10 dark:text-sage-200">
              {t('planner.localTip')}: {day.localTip}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
