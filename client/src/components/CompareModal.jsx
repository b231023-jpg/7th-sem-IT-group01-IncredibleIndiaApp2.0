import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import api from '../services/api';
import { formatINR } from '../utils/constants';
import { SkeletonLine } from './common/Skeleton';
import ErrorState from './common/ErrorState';

const DETAIL_ENDPOINT = {
  destination: (id) => `/destinations/${id}`,
  hotel: (id) => `/hotels/${id}`,
  experience: (id) => `/experiences/${id}`,
  business: (id) => `/businesses/${id}`,
};

const ATTRIBUTE_BUILDERS = {
  destination: (d, t) => [
    ['rating', `${d.rating} (${d.reviewCount})`],
    ['budgetTier', t(`planner.budgetTiers.${d.budgetLevel}.label`, { defaultValue: d.budgetLevel })],
    ['averageDailyCost', formatINR(d.avgCostPerDayINR)],
    ['bestSeason', (d.bestSeason || []).join(', ') || '—'],
    ['sustainability', d.sustainability ? `${d.sustainability.score}/100` : '—'],
    ['hiddenGem', d.isHiddenGem ? t('compare.yes') : t('compare.no')],
  ],
  hotel: (h, t) => [
    ['rating', `${h.rating} (${h.reviewCount})`],
    ['priceTier', t(`planner.budgetTiers.${h.priceTier}.label`, { defaultValue: h.priceTier })],
    ['pricePerNight', formatINR(h.pricePerNightINR)],
    ['amenities', t('compare.amenitiesCount', { count: (h.amenities || []).length })],
    ['ecoFriendly', h.isEcoFriendly ? t('compare.yes') : t('compare.no')],
  ],
  experience: (e, t) => [
    ['rating', `${e.rating} (${e.reviewCount})`],
    ['price', formatINR(e.priceINR)],
    ['duration', t('compare.durationHours', { count: e.durationHours })],
    ['category', e.category],
    ['host', e.host],
  ],
  business: (b, t) => [
    ['rating', `${b.rating} (${b.reviewCount})`],
    ['type', t(`businessTypes.${b.type}`, { defaultValue: b.type })],
    ['verified', b.verified ? t('compare.yes') : t('compare.no')],
    ['languages', (b.languagesSpoken || []).join(', ') || '—'],
  ],
};

export default function CompareModal({ items, onClose }) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState(false);
  const itemType = items[0]?.itemType;
  const buildAttrs = ATTRIBUTE_BUILDERS[itemType];

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all(items.map((item) => api.get(DETAIL_ENDPOINT[item.itemType](item.itemId))))
      .then((responses) => {
        if (active) setDetails(responses.map((response) => response.data.data));
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [items]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="compare-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
      className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-card border border-black/10 bg-white p-5 text-navy-950 shadow-glass backdrop:bg-black/50 dark:border-white/15 dark:bg-navy-950 dark:text-porcelain sm:p-7"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id="compare-title" className="font-display text-xl font-semibold sm:text-2xl">{t('compare.title', { type: t(`saved.types.${itemType}`).toLowerCase() })}</h2>
        <button type="button" onClick={onClose} aria-label={t('compare.close')} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control hover:bg-black/5 dark:hover:bg-white/10"><X size={18} /></button>
      </div>

      {error && <ErrorState message={t('compare.loadError')} />}
      {!error && !details && <div className="space-y-3" role="status" aria-label={t('common.loading')}><SkeletonLine className="h-10 w-1/3" /><SkeletonLine className="h-40" /></div>}
      {!error && details && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-start text-sm">
            <thead><tr><th className="w-32 pb-3 pe-3"><span className="sr-only">{t('compare.attribute')}</span></th>{details.map((item) => <th key={item._id} scope="col" className="pb-3 pe-3 text-start font-display text-base font-semibold">{item.name || item.title}</th>)}</tr></thead>
            <tbody>{buildAttrs(details[0], t).map(([key], rowIndex) => <tr key={key} className="border-t border-black/[0.07] dark:border-white/10"><th scope="row" className="py-3 pe-3 text-start text-xs font-medium text-navy-800/70 dark:text-porcelain/55">{t(`compare.attributes.${key}`)}</th>{details.map((item) => <td key={item._id} className="py-3 pe-3">{buildAttrs(item, t)[rowIndex][1]}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
    </dialog>
  );
}
