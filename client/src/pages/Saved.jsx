import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bookmark, Trash2, ArrowRight, Scale } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import CompareModal from '../components/CompareModal';
import CatalogueIntro from '../components/common/CatalogueIntro';

const TYPE_ROUTES = {
  destination: (id) => `/destination/${id}`,
  hotel: (id) => `/hotels/${id}`,
  experience: (id) => `/experience/${id}`,
  business: () => '/businesses',
  post: (id) => `/community/post/${id}`,
};
const FILTERS = ['', 'destination', 'hotel', 'experience', 'business', 'post'];

export default function Saved() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('');
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  async function load() {
    setError(false);
    setItems(null);
    try {
      const { data } = await api.get('/saved', { params: filter ? { itemType: filter } : {} });
      setItems(data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleRemove(id) {
    try {
      await api.delete(`/saved/${id}`);
      setItems((current) => current.filter((item) => item._id !== id));
      setCompareIds((current) => current.filter((itemId) => itemId !== id));
      toast.success(t('saved.removed'));
    } catch {
      toast.error(t('saved.removeError'));
    }
  }

  const compareItems = items?.filter((item) => compareIds.includes(item._id)) || [];

  return (
    <div>
      <CatalogueIntro eyebrow={t('saved.eyebrow')} title={t('saved.title')} subtitle={t('saved.subtitle')} />
      <main className="mt-8">
        <div className="flex flex-wrap gap-2 border-b border-mist pb-5 dark:border-white/10">
          {FILTERS.map((value) => (
            <button key={value || 'all'} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-control px-4 py-2 text-sm font-medium transition-colors ${filter === value ? 'bg-navy-950 text-white dark:bg-porcelain dark:text-navy-950' : 'text-navy-800/70 hover:bg-black/5 dark:text-porcelain/80 dark:hover:bg-white/10'}`}>
              {value ? t(`saved.types.${value}`) : t('trips.all')}
            </button>
          ))}
        </div>

        {compareIds.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-card border border-brass-400/30 bg-brass-50 p-4 dark:bg-brass-500/10">
            <Scale size={17} className="text-brass-700 dark:text-brass-300" aria-hidden="true" />
            <span className="text-sm font-medium">{t('saved.selectedCount', { count: compareIds.length })}</span>
            <button type="button" disabled={compareIds.length < 2} onClick={() => setShowCompare(true)} className="btn-primary !py-2 text-sm">{t('saved.compare')}</button>
            <button type="button" onClick={() => setCompareIds([])} className="btn-ghost !py-2 text-sm">{t('saved.clear')}</button>
          </div>
        )}

        <div className="mt-7">
          {error && <ErrorState message={t('saved.loadError')} onRetry={load} />}
          {!error && !items && <SkeletonGrid count={4} />}
          {!error && items && items.length === 0 && <EmptyState icon={Bookmark} title={t('saved.emptyTitle')} description={t('saved.emptyBody')} action={<Link to="/explore" className="btn-primary">{t('saved.exploreCta')}<ArrowRight size={15} className="rtl:rotate-180" /></Link>} />}
          {!error && items && items.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article key={item._id} className="flex min-w-0 flex-col rounded-card border border-mist bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex items-start justify-between gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-mist text-sage-700 dark:bg-white/10 dark:text-sage-200"><Bookmark size={17} /></span><span className="text-[10px] font-semibold uppercase tracking-wider text-navy-800/70 dark:text-porcelain/80">{t(`saved.types.${item.itemType}`)}</span></div>
                  <h2 className="mt-4 font-display text-lg font-semibold">{item.itemName}</h2>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                    {item.itemType === 'destination' && <button type="button" aria-pressed={compareIds.includes(item._id)} onClick={() => setCompareIds((current) => current.includes(item._id) ? current.filter((id) => id !== item._id) : current.length < 3 ? [...current, item._id] : current)} className={`rounded-control border px-3 py-2 text-xs font-medium ${compareIds.includes(item._id) ? 'border-sage-600 bg-sage-600 text-white' : 'border-mist dark:border-white/10'}`}>{t('saved.compare')}</button>}
                    <Link to={TYPE_ROUTES[item.itemType](item.itemId)} aria-label={t('saved.viewItem', { name: item.itemName })} className="btn-ghost !px-3 !py-2 text-sm">{t('saved.view')}<ArrowRight size={13} className="rtl:rotate-180" /></Link>
                    <button type="button" onClick={() => handleRemove(item._id)} aria-label={t('saved.removeItem', { name: item.itemName })} className="btn-ghost !p-2 text-danger-700 dark:text-danger-300"><Trash2 size={15} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
        {showCompare && compareItems.length >= 2 && <CompareModal items={compareItems.map((item) => ({ itemType: item.itemType, itemId: item.itemId }))} onClose={() => setShowCompare(false)} />}
      </main>
    </div>
  );
}
