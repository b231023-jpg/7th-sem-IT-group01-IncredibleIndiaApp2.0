import ScrollTitle from '../components/common/ScrollTitle';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Info, ListChecks, Phone, ShieldCheck } from 'lucide-react';
import CatalogueIntro from '../components/common/CatalogueIntro';
import { EMERGENCY_NUMBERS } from '../utils/constants';

const CHECKLIST = ['id', 'insurance', 'contacts', 'bookings', 'numbers', 'firstAid', 'offline'];

export default function Safety() {
  const { t } = useTranslation();
  const [checked, setChecked] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ym_safety_checklist') || '{}'); } catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem('ym_safety_checklist', JSON.stringify(checked));
  }, [checked]);

  return (
    <div>
      <CatalogueIntro eyebrow={t('safety.eyebrow')} title={t('safety.title')} subtitle={t('safety.subtitle')} />
      <main className="page-shell py-12 sm:py-16">
        <div className="flex items-start gap-3 rounded-card border border-gold-400/30 bg-gold-50 p-5 text-sm leading-6 dark:bg-gold-500/10">
          <Info size={19} className="mt-0.5 shrink-0 text-charcoal-700 dark:text-gold-300" aria-hidden="true" />
          <div><p className="font-semibold">{t('safety.dispatchTitle')}</p><p className="mt-1 text-charcoal-800/80 dark:text-ivory/80">{t('safety.dispatchBody')}</p></div>
        </div>

        <section className="mt-12">
          <div className="flex items-center gap-2"><Phone size={19} className="text-charcoal-700 dark:text-sage-300" aria-hidden="true" /><ScrollTitle as="h2" className="font-display text-2xl font-semibold">{t('safety.numbersTitle')}</ScrollTitle></div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EMERGENCY_NUMBERS.map((number) => (
              <a key={number.value} href={`tel:${number.value}`} className="group flex items-center justify-between rounded-card border border-stone bg-white p-5 transition-colors hover:border-gold-400 dark:border-white/10 dark:bg-white/[0.04]">
                <span className="text-sm font-medium">{t(`safety.numbers.${number.value}`)}</span>
                <span className="font-display text-2xl font-semibold text-charcoal-700 group-hover:underline dark:text-sage-200">{number.value}</span>
              </a>
            ))}
          </div>
        </section>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <section>
            <div className="flex items-center gap-2"><ShieldCheck size={19} className="text-charcoal-700 dark:text-sage-300" aria-hidden="true" /><ScrollTitle as="h2" className="font-display text-2xl font-semibold">{t('safety.tipsTitle')}</ScrollTitle></div>
            <ul className="mt-5 space-y-3">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <li key={index} className="flex gap-3 rounded-card border border-stone bg-white p-4 text-sm leading-6 dark:border-white/10 dark:bg-white/[0.04]"><ShieldCheck size={16} className="mt-1 shrink-0 text-charcoal-700 dark:text-sage-300" aria-hidden="true" />{t(`safety.tips.${index}`)}</li>
              ))}
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-2"><ListChecks size={19} className="text-charcoal-700 dark:text-sage-300" aria-hidden="true" /><ScrollTitle as="h2" className="font-display text-2xl font-semibold">{t('safety.checklistTitle')}</ScrollTitle></div>
            <p className="mt-2 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('safety.checklistSubtitle')}</p>
            <div className="mt-5 divide-y divide-black/5 rounded-card border border-stone bg-white dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.04]">
              {CHECKLIST.map((item) => (
                <label key={item} className="flex cursor-pointer items-center gap-3 p-4 text-sm">
                  <input type="checkbox" checked={!!checked[item]} onChange={() => setChecked((current) => ({ ...current, [item]: !current[item] }))} className="h-4 w-4 accent-sage-600" />
                  <span className={checked[item] ? 'text-charcoal-800/80 line-through dark:text-ivory/80' : ''}>{t(`safety.checklist.${item}`)}</span>
                </label>
              ))}
            </div>
            <Link to="/explore" className="btn-secondary mt-6">{t('safety.exploreCta')}<ArrowRight size={15} className="rtl:rotate-180" /></Link>
          </section>
        </div>
      </main>
    </div>
  );
}
