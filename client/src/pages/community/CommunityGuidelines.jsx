import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Mail, ShieldCheck } from 'lucide-react';

const CONTACT_EMAIL = import.meta.env.VITE_COMMUNITY_CONTACT_EMAIL || '';

export default function CommunityGuidelines() {
  const { t } = useTranslation();
  const rules = t('community.guidelines.rules', { returnObjects: true });
  const reasons = ['spam', 'harassment', 'misinformation', 'off-topic', 'other'];

  return (
    <div className="page-shell py-8 sm:py-10">
      <header className="max-w-3xl">
        <p className="eyebrow">{t('community.guidelines.eyebrow')}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">{t('community.guidelines.title')}</h1>
        <p className="mt-3 text-base leading-7 text-navy-800/75 dark:text-porcelain/80">{t('community.guidelines.intro')}</p>
      </header>

      <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <section className="rounded-card border border-mist bg-white p-6 dark:border-white/10 dark:bg-white/[0.04]">
            <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
              <ShieldCheck size={20} className="text-sage-700 dark:text-sage-200" aria-hidden="true" />
              {t('community.guidelines.rulesTitle')}
            </h2>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-navy-800/80 dark:text-porcelain/85">
              {(Array.isArray(rules) ? rules : []).map((rule, index) => (
                <li key={rule} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass-500 text-xs font-bold text-navy-950">{index + 1}</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-card border border-mist bg-white p-6 dark:border-white/10 dark:bg-white/[0.04]">
            <h2 className="font-display text-2xl font-semibold">{t('community.guidelines.reportTitle')}</h2>
            <p className="mt-2 text-sm leading-6 text-navy-800/75 dark:text-porcelain/80">{t('community.guidelines.reportBody')}</p>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {reasons.map((reason) => (
                <li key={reason} className="rounded-control bg-mist/70 px-3 py-2 font-medium text-navy-900 dark:bg-white/10 dark:text-porcelain">
                  {t(`community.report.reasons.${reason}`)}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-card border border-mist bg-white p-6 dark:border-white/10 dark:bg-white/[0.04]">
            <h2 className="font-display text-2xl font-semibold">{t('community.guidelines.deleteTitle')}</h2>
            <p className="mt-2 text-sm leading-6 text-navy-800/75 dark:text-porcelain/80">{t('community.guidelines.deleteBody')}</p>
            <p className="mt-2 text-sm leading-6 text-navy-800/75 dark:text-porcelain/80">{t('community.guidelines.deleteBody2')}</p>
          </section>

          <section className="rounded-card border border-mist bg-white p-6 dark:border-white/10 dark:bg-white/[0.04]">
            <h2 className="font-display text-2xl font-semibold">{t('community.guidelines.contactTitle')}</h2>
            {CONTACT_EMAIL ? (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-navy-800/80 dark:text-porcelain/85">
                <Mail size={16} aria-hidden="true" />
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brass-700 underline dark:text-brass-300">{CONTACT_EMAIL}</a>
              </p>
            ) : (
              <div className="mt-3 rounded-control border border-warning-500/30 bg-warning-50 p-3 text-sm text-warning-900 dark:border-warning-400/30 dark:bg-warning-500/10 dark:text-warning-200" role="status">
                <p className="flex items-center gap-2 font-semibold"><AlertTriangle size={15} aria-hidden="true" />{t('community.guidelines.contactMissingTitle')}</p>
                <p className="mt-1 leading-6">
                  {t('community.guidelines.contactMissingBody')}{' '}
                  <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-xs dark:bg-black/30">VITE_COMMUNITY_CONTACT_EMAIL</code>{' '}
                  {t('community.guidelines.contactMissingWhere')}
                </p>
              </div>
            )}
            <p className="mt-3 text-sm text-navy-800/75 dark:text-porcelain/80">
              <Link to="/contact" className="font-semibold text-brass-700 underline dark:text-brass-300">{t('community.guidelines.contactCta')}</Link>
            </p>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-card border border-mist bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
            <h2 className="font-display text-xl font-semibold">{t('community.guidelines.creditTitle')}</h2>
            <p className="mt-2 text-sm leading-6 text-navy-800/75 dark:text-porcelain/80">
              {t('community.guidelines.creditLine')}
            </p>
          </div>
          <div className="rounded-card border border-mist bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-sm leading-6 text-navy-800/75 dark:text-porcelain/80">{t('community.guidelines.demoNote')}</p>
            <Link to="/community" className="btn-secondary mt-4 w-full">{t('community.guidelines.backCta')}</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
