import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Star, MapPin, Leaf, Bookmark, ArrowUpRight, BadgeCheck, CalendarDays, Accessibility, Sparkles } from 'lucide-react';
import { formatINR } from '../../utils/constants';
import Scene from '../visuals/Scene';
import { sceneForDestination, imageForDestination } from '../../utils/scenes';

function primaryCategory(destination) {
  const raw = destination.tags?.[0] || destination.interests?.[0] || destination.region;
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : null;
}

export default function DestinationCard({ destination, onSave, saved, size = 'md', reason = '' }) {
  const { t } = useTranslation();
  const heightClass = size === 'lg' ? 'h-64 sm:h-80' : size === 'sm' ? 'h-36' : 'h-52';
  const category = primaryCategory(destination);

  return (
    <article
      className="card group overflow-hidden transition-shadow duration-300 hover:shadow-glass hover:shadow-charcoal-900/10 dark:hover:shadow-black/40"
    >
      <div className="relative">
        <Link to={`/destination/${destination.slug || destination._id}`} className="block" aria-label={destination.name}>
          <Scene scene={sceneForDestination(destination)} image={imageForDestination(destination)} className={`w-full ${heightClass}`}>
            <div className="absolute inset-0 flex items-end justify-between gap-3 p-4">
              <div className="flex flex-wrap gap-1.5">
                {destination.isHiddenGem && <span className="chip !border-white/30 !bg-charcoal-950/85 !text-white backdrop-blur-sm">{t('common.hiddenGem')}</span>}
                {destination.isTrending && <span className="chip !border-white/30 !bg-charcoal-950/85 !text-white backdrop-blur-sm">{t('common.trending')}</span>}
                {destination.accessibility?.wheelchairFriendly && <span className="chip !border-white/30 !bg-charcoal-950/85 !text-white backdrop-blur-sm"><Accessibility size={12} aria-hidden="true" /> {t('cards.wheelchairFriendly')}</span>}
              </div>
              <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-opacity group-hover:flex"><ArrowUpRight size={16} aria-hidden="true" /></span>
            </div>
            <span className="absolute start-4 top-3 inline-flex items-center gap-1 rounded-full bg-charcoal-950/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm"><BadgeCheck size={12} aria-hidden="true" /> {t('cards.verified')}</span>
          </Scene>
        </Link>
        {onSave && (
          <button
            type="button"
            onClick={() => onSave(destination)}
            aria-label={saved ? t('cards.removeSaved', { name: destination.name }) : t('cards.saveDestination', { name: destination.name })}
            aria-pressed={Boolean(saved)}
            className="absolute end-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-charcoal-950/85 text-white backdrop-blur-sm transition-colors hover:bg-charcoal-950/85"
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        )}
      </div>
      <Link to={`/destination/${destination.slug || destination._id}`} className="block p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold leading-snug">{destination.name}</h3>
          <span className="flex shrink-0 items-center gap-1 text-sm text-charcoal-700 dark:text-gold-300"><Star size={13} fill="currentColor" aria-hidden="true" /> {destination.rating?.toFixed(1)}</span>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-charcoal-800/80 dark:text-ivory/80"><MapPin size={12} aria-hidden="true" /> {destination.state}{category && <><span aria-hidden="true">·</span> {category}</>}</p>
        {destination.bestSeason?.length > 0 && <p className="mt-2 flex items-center gap-1.5 text-[11px] text-charcoal-800/80 dark:text-ivory/80"><CalendarDays size={11} aria-hidden="true" /> {t('cards.bestIn', { seasons: destination.bestSeason.slice(0, 2).join(', ') })}</p>}
        {reason && (
          <p className="mt-3 flex items-start gap-1.5 rounded-control bg-sage-50 p-2 text-[11px] leading-5 text-charcoal-800 dark:bg-sage-500/10 dark:text-sage-100">
            <Sparkles size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span><strong>{t('dashboard.whySuggested')}</strong> {reason}</span>
          </p>
        )}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone pt-4 text-sm dark:border-white/10">
          <span className="text-charcoal-800/80 dark:text-ivory/80">~{formatINR(destination.avgCostPerDayINR)}<span className="text-xs opacity-60"> / {t('cards.day')}</span></span>
          {destination.sustainability?.score && <span className="flex items-center gap-1 text-xs text-charcoal-700 dark:text-sage-300"><Leaf size={12} aria-hidden="true" /> {destination.sustainability.score}/100</span>}
        </div>
      </Link>
    </article>
  );
}
