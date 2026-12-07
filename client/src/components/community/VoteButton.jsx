import { ArrowBigUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * The vertical vote control used on posts and comments. It never decides the
 * score itself: the server response replaces the value after each request.
 */
export default function VoteButton({ score = 0, voted = false, onVote, disabled = false, compact = false, className = '' }) {
  const { t } = useTranslation();
  const label = voted ? t('community.vote.remove') : t('community.vote.add');

  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <button
        type="button"
        onClick={onVote}
        disabled={disabled}
        aria-pressed={voted}
        aria-label={label}
        title={label}
        className={`flex items-center justify-center rounded-control border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500 focus-visible:ring-offset-2 disabled:opacity-50 ${
          compact ? 'h-8 w-8' : 'h-10 w-10'
        } ${
          voted
            ? 'border-brass-500 bg-brass-500 text-navy-950'
            : 'border-mist bg-white text-navy-800 hover:border-brass-400 hover:text-brass-700 dark:border-white/15 dark:bg-white/[0.04] dark:text-porcelain dark:hover:text-brass-300'
        }`}
      >
        <ArrowBigUp size={compact ? 17 : 20} aria-hidden="true" fill={voted ? 'currentColor' : 'none'} />
      </button>
      <span
        className="text-xs font-semibold tabular-nums text-navy-800 dark:text-porcelain"
        aria-live="polite"
        aria-atomic="true"
      >
        {score}
      </span>
    </div>
  );
}
