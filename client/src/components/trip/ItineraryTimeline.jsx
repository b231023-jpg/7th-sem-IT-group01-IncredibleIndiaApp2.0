import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Clock, GripVertical, ChevronUp, ChevronDown } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/constants';

const SLOTS = ['morning', 'afternoon', 'evening'];

/**
 * Itinerary timeline shared by the owner's trip page and the public shared
 * page. `editable` adds drag-and-drop plus keyboard move buttons and saves the
 * new order on the server, so it survives a refresh.
 */
export default function ItineraryTimeline({ trip, editable = false, onReordered }) {
  const { t } = useTranslation();
  const [days, setDays] = useState(trip.itinerary || []);
  // The drag source is held in a ref as well as state: the drop handler runs
  // in the same tick as the last drag event, before React re-renders.
  const draggingRef = useRef(null);
  const [dragging, setDragging] = useState(null);
  const [overIndex, setOverIndex] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDays(trip.itinerary || []);
  }, [trip.itinerary]);

  async function persist(next) {
    if (busy) return;
    const previous = days;
    setDays(next);
    setBusy(true);
    try {
      const { data } = await api.put(`/trips/${trip._id}/itinerary/order`, {
        order: next.map((day) => day.day),
      });
      setDays(data.data.itinerary);
      if (onReordered) onReordered(data.data);
      toast.success(t('tripTools.itinerarySaved'));
    } catch (err) {
      setDays(previous);
      toast.error(err.response?.data?.message || t('tripTools.saveError'));
    } finally {
      setBusy(false);
      draggingRef.current = null;
      setDragging(null);
      setOverIndex(null);
    }
  }

  function move(from, to) {
    if (from === to || from < 0 || to < 0 || from >= days.length || to >= days.length) return;
    const next = [...days];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    persist(next);
  }

  function handleDrop(event, index) {
    event.preventDefault();
    const from = draggingRef.current ?? Number(event.dataTransfer?.getData('text/plain'));
    if (!Number.isInteger(from) || from < 0 || from === index) {
      draggingRef.current = null;
      setDragging(null);
      setOverIndex(null);
      return;
    }
    move(from, index);
  }

  return (
    <div className="mt-6 space-y-4">
      {editable && days.length > 1 && (
        <p className="print:hidden text-xs text-charcoal-800/80 dark:text-ivory/80">{t('tripTools.reorderHint')}</p>
      )}

      {days.map((day, index) => {
        const isOver = editable && overIndex === index && dragging !== null && dragging !== index;
        return (
          <article
            key={`${day.day}-${index}`}
            draggable={editable}
            onDragStart={editable ? (event) => {
              draggingRef.current = index;
              setDragging(index);
              if (event.dataTransfer) {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', String(index));
              }
            } : undefined}
            onDragOver={editable ? (event) => { event.preventDefault(); setOverIndex(index); } : undefined}
            onDragLeave={editable ? () => setOverIndex((current) => (current === index ? null : current)) : undefined}
            onDrop={editable ? (event) => handleDrop(event, index) : undefined}
            className={`card p-4 sm:p-6 ${isOver ? 'ring-2 ring-gold-400' : ''} ${busy ? 'opacity-80' : ''}`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                {editable && <GripVertical size={16} aria-hidden="true" className="text-charcoal-800/80 dark:text-ivory/80" />}
                {t('itinerary.day', { day: index + 1 })}
              </h2>
              <div className="flex items-center gap-3">
                {day.estimatedDistanceKm !== undefined && (
                  <span className="text-xs text-charcoal-800/80 dark:text-ivory/80">
                    ~{day.estimatedDistanceKm} km
                  </span>
                )}
                {editable && (
                  <span className="flex gap-1 print:hidden">
                    <button
                      type="button"
                      onClick={() => move(index, index - 1)}
                      disabled={index === 0 || busy}
                      className="btn-ghost !p-1.5 disabled:opacity-30"
                      aria-label={t('tripTools.moveUp', { day: index + 1 })}
                    >
                      <ChevronUp size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, index + 1)}
                      disabled={index === days.length - 1 || busy}
                      className="btn-ghost !p-1.5 disabled:opacity-30"
                      aria-label={t('tripTools.moveDown', { day: index + 1 })}
                    >
                      <ChevronDown size={15} />
                    </button>
                  </span>
                )}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SLOTS.map((slot) => {
                const activity = day[slot] || {};
                return (
                  <div key={slot} className="rounded-control bg-white p-4 dark:bg-white/[0.06]">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal-700 dark:text-sage-300">
                      <Clock size={12} aria-hidden="true" /> {t(`itinerary.${slot}`)}
                    </p>
                    <p className="mt-2 text-sm font-semibold">{activity.title}</p>
                    {activity.description && (
                      <p className="mt-1 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">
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
              <p className="mt-4 rounded-control bg-sage-50 p-3 text-xs leading-5 text-charcoal-800 dark:bg-sage-500/10 dark:text-sage-200">
                {t('planner.localTip')}: {day.localTip}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
