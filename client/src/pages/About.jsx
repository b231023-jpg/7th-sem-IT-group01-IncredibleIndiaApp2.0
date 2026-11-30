import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Leaf, Lightbulb, MapPin, Target, TrendingUp, Users } from 'lucide-react';
import CatalogueIntro from '../components/common/CatalogueIntro';

const IMPACT_ICONS = [MapPin, Users, Leaf, TrendingUp];

export default function About() {
  const { t } = useTranslation();

  return (
    <div>
      <CatalogueIntro eyebrow={t('about.eyebrow')} title={t('about.title')} subtitle={t('about.subtitle')} action={<Link to="/explore" className="btn-primary">{t('about.exploreCta')}<ArrowRight size={16} className="rtl:rotate-180" /></Link>} />
      <main className="page-shell py-12 sm:py-16">
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {[
            { icon: Target, title: t('about.problemTitle'), body: t('about.problemBody') },
            { icon: Lightbulb, title: t('about.solutionTitle'), body: t('about.solutionBody') },
            { icon: TrendingUp, title: t('about.impactTitle'), body: t('about.impactBody') },
          ].map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-card border border-black/[0.07] bg-white p-6 dark:border-white/10 dark:bg-white/[0.04] sm:p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-control bg-mist text-sage-700 dark:bg-white/10 dark:text-sage-200"><Icon size={20} aria-hidden="true" /></span>
              <h2 className="mt-5 font-display text-xl font-semibold">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-navy-800/65 dark:text-porcelain/65">{body}</p>
            </article>
          ))}
        </section>

        <section className="mt-14">
          <p className="eyebrow">{t('about.changeEyebrow')}</p>
          <h2 className="mt-2 font-display text-3xl font-semibold">{t('about.changeTitle')}</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((index) => {
              const Icon = IMPACT_ICONS[index];
              return (
                <div key={index} className="flex items-start gap-4 rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
                  <Icon size={19} className="mt-0.5 shrink-0 text-brass-700 dark:text-brass-300" aria-hidden="true" />
                  <p className="text-sm leading-6 text-navy-800/75 dark:text-porcelain/75">{t(`about.impacts.${index}`)}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-14 overflow-hidden rounded-card bg-navy-950 text-white">
          <div className="grid grid-cols-1 gap-8 p-7 sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow !text-brass-300">{t('about.engineEyebrow')}</p>
              <h2 className="mt-3 font-display text-3xl font-semibold">{t('about.engineTitle')}</h2>
            </div>
            <div>
              <p className="text-sm leading-7 text-white/70">{t('about.engineBody')}</p>
              <Link to="/planner" className="btn-primary mt-6">{t('about.planCta')}<ArrowRight size={16} className="rtl:rotate-180" /></Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
