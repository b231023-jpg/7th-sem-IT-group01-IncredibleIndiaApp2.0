import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, BarChart3, Recycle, Sparkles, TrainFront, TreePine, Users } from 'lucide-react';
import api from '../services/api';
import CatalogueIntro from '../components/common/CatalogueIntro';
import DestinationCard from '../components/cards/DestinationCard';
import HotelCard from '../components/cards/HotelCard';
import { SkeletonGrid } from '../components/common/Skeleton';
import ErrorState from '../components/common/ErrorState';

const TIP_ICONS = [Recycle, Users, TrainFront, TreePine];

function Metric({ label, value }) {
  return <div className="rounded-control bg-white/70 p-4 dark:bg-black/10"><p className="font-display text-2xl font-semibold">{value}</p><p className="mt-1 text-xs opacity-60">{label}</p></div>;
}

export default function Sustainability() {
  const { t } = useTranslation();
  const [ecoDestinations, setEcoDestinations] = useState(null);
  const [ecoHotels, setEcoHotels] = useState(null);
  const [error, setError] = useState(false);
  const [impact, setImpact] = useState(null);
  const [evaluation, setEvaluation] = useState(null);

  async function load() {
    setError(false);
    setEcoDestinations(null);
    setEcoHotels(null);
    try {
      const [dRes, hRes] = await Promise.all([
        api.get('/destinations', { params: { hiddenGems: true, sort: 'rating', limit: 6 } }),
        api.get('/hotels', { params: { ecoFriendly: true, limit: 6 } }),
      ]);
      setEcoDestinations(dRes.data.data);
      setEcoHotels(hRes.data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => {
    load();
    Promise.all([api.get('/impact'), api.get('/ai/evaluation')]).then(([i, e]) => { setImpact(i.data.data); setEvaluation(e.data.data); }).catch(() => {});
  }, []);

  return (
    <div>
      <CatalogueIntro eyebrow={t('sustainability.eyebrow')} title={t('sustainability.title')} subtitle={t('sustainability.subtitle')} />
      <main className="page-shell py-12 sm:py-16">
        {impact && (
          <section className="rounded-card border border-sage-500/20 bg-sage-50 p-6 dark:bg-sage-500/10 sm:p-8">
            <div className="flex items-center gap-2"><BarChart3 size={19} className="text-charcoal-700 dark:text-sage-200" aria-hidden="true" /><ScrollTitle as="h2" className="font-display text-xl font-semibold">{t('sustainability.impactTitle')}</ScrollTitle></div>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Metric label={t('sustainability.destinations')} value={impact.destinations} />
              <Metric label={t('sustainability.hiddenGems')} value={impact.hiddenGems} />
              <Metric label={t('sustainability.avgScore')} value={`${impact.avgSustainability}/100`} />
              <Metric label={t('sustainability.localEconomy')} value={`${impact.avgLocalEconomy}/100`} />
            </div>
            <p className="mt-4 text-xs leading-5 opacity-60">{t('sustainability.impactNote')}</p>
          </section>
        )}

        {evaluation && (
          <section className="mt-6 rounded-card border border-stone bg-white p-6 dark:border-white/10 dark:bg-white/[0.04] sm:p-8">
            <div className="flex items-center gap-2"><Sparkles size={19} className="text-charcoal-700 dark:text-gold-300" aria-hidden="true" /><ScrollTitle as="h2" className="font-display text-xl font-semibold">{t('sustainability.evaluationTitle')}</ScrollTitle></div>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Metric label={t('sustainability.precisionAt5')} value={`${Math.round(evaluation.precisionAt5 * 100)}%`} />
              <Metric label={t('sustainability.recallAt5')} value={`${Math.round(evaluation.recallAt5 * 100)}%`} />
              <Metric label={t('sustainability.f1At5')} value={`${Math.round(evaluation.f1At5 * 100)}%`} />
              <Metric label={t('sustainability.benchmarkCases')} value={evaluation.benchmarkCases} />
            </div>
            <p className="mt-4 text-xs leading-5 opacity-60">{t('sustainability.evaluationNote')}</p>
          </section>
        )}

        <section className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((index) => {
            const Icon = TIP_ICONS[index];
            return (
              <article key={index} className="rounded-card border border-stone bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
                <Icon size={22} className="text-charcoal-700 dark:text-sage-300" aria-hidden="true" />
                <h3 className="mt-4 font-display text-lg font-semibold">{t(`sustainability.tips.${index}.title`)}</h3>
                <p className="mt-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t(`sustainability.tips.${index}.body`)}</p>
              </article>
            );
          })}
        </section>

        {error && <div className="mt-10"><ErrorState message={t('sustainability.loadError')} onRetry={load} /></div>}

        <section className="mt-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <ScrollTitle as="h2" className="font-display text-2xl font-semibold">{t('sustainability.destinationsTitle')}</ScrollTitle>
            <Link to="/explore?filter=hidden-gems" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-charcoal-700 hover:underline dark:text-sage-200">{t('common.viewAll')}<ArrowRight size={14} className="rtl:rotate-180" /></Link>
          </div>
          {!error && !ecoDestinations && <SkeletonGrid count={3} className="lg:grid-cols-3" />}
          {!error && ecoDestinations && <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{ecoDestinations.map((destination, index) => <DestinationCard key={destination._id} destination={destination} index={index} />)}</div>}
        </section>

        <section className="mt-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <ScrollTitle as="h2" className="font-display text-2xl font-semibold">{t('sustainability.hotelsTitle')}</ScrollTitle>
            <Link to="/hotels?ecoFriendly=true" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-charcoal-700 hover:underline dark:text-sage-200">{t('common.viewAll')}<ArrowRight size={14} className="rtl:rotate-180" /></Link>
          </div>
          {!error && !ecoHotels && <SkeletonGrid count={3} className="lg:grid-cols-3" />}
          {!error && ecoHotels && <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">{ecoHotels.map((hotel, index) => <HotelCard key={hotel._id} hotel={hotel} index={index} />)}</div>}
        </section>
      </main>
    </div>
  );
}
