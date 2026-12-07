import ScrollTitle from './ScrollTitle';
import { MapPin, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Scene from '../visuals/Scene';

export default function DetailHero({
  title,
  eyebrow,
  location,
  rating,
  reviewCount,
  badges = [],
  scene,
  image,
  visualLabel,
  gallery,
}) {
  const { t } = useTranslation();

  return (
    <Scene
      scene={scene}
      image={image}
      priority
      className="relative flex min-h-[22rem] items-end sm:min-h-[30rem] lg:min-h-[34rem]"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-charcoal-950/85 via-charcoal-950/40 to-transparent"
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-8 pt-24 text-white sm:px-6 sm:pb-10 lg:px-10">
        <div className="max-w-4xl">
          {eyebrow && <p className="eyebrow !text-ivory">{eyebrow}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {badges.map((badge) => (
              <span key={badge} className="chip !border-white/30 !bg-charcoal-950/85 !text-white backdrop-blur-sm">
                {badge}
              </span>
            ))}
          </div>
          <ScrollTitle as="h1" className="mt-4 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.02em] sm:text-5xl lg:text-6xl">
            {title}
          </ScrollTitle>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/85">
            {location && (
              <span className="flex items-center gap-1.5">
                <MapPin size={15} aria-hidden="true" /> {location}
              </span>
            )}
            {Number.isFinite(rating) && (
              <span className="flex items-center gap-1.5">
                <Star size={14} fill="currentColor" className="text-gold-300" aria-hidden="true" />
                <span className="font-semibold text-white">{rating.toFixed(1)}</span>
                <span>({reviewCount || 0} {t('common.reviews')})</span>
              </span>
            )}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {gallery}
          {visualLabel && <span className="text-xs text-ivory/85">{visualLabel}</span>}
        </div>
      </div>
    </Scene>
  );
}
