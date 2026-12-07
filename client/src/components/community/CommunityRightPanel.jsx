import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PenLine, ShieldCheck, Users } from 'lucide-react';

export default function CommunityRightPanel({ board, onCreate }) {
  const { t } = useTranslation();

  return (
    <aside className="space-y-4" aria-label={t('community.panel.label')}>
      <div className="rounded-card border border-stone bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
        <p className="eyebrow !text-charcoal-800/80 dark:!text-gold-300">
          {board ? (board.kind === 'state' ? t('community.panel.stateBoard') : t('community.panel.themeBoard')) : t('community.panel.home')}
        </p>
        <h2 className="mt-2 font-display text-2xl font-semibold">
          {board ? board.name : t('community.panel.homeTitle')}
        </h2>
        <p className="mt-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">
          {board?.description || t('community.panel.homeBody')}
        </p>

        {board && (
          <p className="mt-3 flex items-center gap-2 text-xs font-medium text-charcoal-800/80 dark:text-ivory/80">
            <Users size={14} aria-hidden="true" />
            {t('community.panel.followers', { count: board.followersCount || 0 })}
          </p>
        )}

        <button type="button" onClick={onCreate} className="btn-accent mt-4 w-full">
          <PenLine size={16} aria-hidden="true" />
          {t('community.panel.create')}
        </button>
      </div>

      <div className="rounded-card border border-stone bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
        <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
          <ShieldCheck size={17} className="text-charcoal-700 dark:text-sage-200" aria-hidden="true" />
          {t('community.panel.rulesTitle')}
        </h3>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">
          {(board?.rules?.length ? board.rules : t('community.panel.defaultRules', { returnObjects: true })).map((rule) => (
            <li key={rule} className="flex gap-2">
              <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold-500" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
        <Link to="/community/guidelines" className="btn-ghost mt-3 !px-0 text-sm">
          {t('community.panel.guidelines')}
        </Link>
      </div>
    </aside>
  );
}
