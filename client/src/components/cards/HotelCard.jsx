import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Star, Leaf, MapPin, ArrowUpRight } from 'lucide-react';
import { formatINR } from '../../utils/constants';
import Scene from '../visuals/Scene';
import { sceneForHotel, imageForHotel } from '../../utils/scenes';

export default function HotelCard({ hotel }) {
  const { t } = useTranslation();

  return (
    <article
      className="card group overflow-hidden transition-shadow duration-300 hover:shadow-glass hover:shadow-charcoal-900/10 dark:hover:shadow-black/40"
    >
      <Link to={`/hotels/${hotel._id}`} className="block">
        <div className="relative">
          <Scene scene={sceneForHotel(hotel)} image={hotel.images?.[0] || imageForHotel(hotel)} className="h-48 w-full">
            {hotel.isEcoFriendly && <span className="chip absolute start-3 top-3 !border-white/30 !bg-charcoal-950/85 !text-white backdrop-blur-sm"><Leaf size={11} aria-hidden="true" /> {t('details.ecoFriendly')}</span>}
            <span className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-950/85 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"><ArrowUpRight size={15} aria-hidden="true" /></span>
          </Scene>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl font-semibold leading-snug">{hotel.name}</h3>
            <span className="flex shrink-0 items-center gap-1 text-sm text-charcoal-700 dark:text-gold-300"><Star size={13} fill="currentColor" aria-hidden="true" /> {hotel.rating?.toFixed(1)}</span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-charcoal-800/80 dark:text-ivory/80"><MapPin size={12} aria-hidden="true" /> {hotel.destinationName}</p>
          {hotel.amenities?.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{hotel.amenities.slice(0, 3).map((amenity) => <span key={amenity} className="chip !px-2.5 !py-1 !text-xs">{amenity}</span>)}</div>}
          <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-stone pt-4 dark:border-white/10">
            <span className="font-display text-2xl font-semibold">{formatINR(hotel.pricePerNightINR)}</span>
            <span className="text-xs text-charcoal-800/80 dark:text-ivory/80">{t('common.perNight')}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
