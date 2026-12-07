import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Bookmark, Flag, MapPin, MessageSquare, Share2, ShieldCheck, Sparkles } from 'lucide-react';
import VoteButton from './VoteButton';
import ReportDialog from './ReportDialog';
import { relativeTime, formatCount } from '../../utils/relativeTime';

export default function PostCard({ post, compact = false, onVote, onSave, canInteract, onRequireAuth }) {
  const { t, i18n } = useTranslation();
  const [reportOpen, setReportOpen] = useState(false);
  const [saved, setSaved] = useState(Boolean(post.viewer?.saved));
  const [score, setScore] = useState(post.score);
  const [voted, setVoted] = useState(Boolean(post.viewer?.voted));
  const [busy, setBusy] = useState(false);
  const postUrl = `${window.location.origin}/community/post/${post.id}`;

  async function handleVote() {
    if (!canInteract) {
      onRequireAuth?.();
      return;
    }
    setBusy(true);
    try {
      const next = await onVote(post);
      if (next) {
        setVoted(next.voted);
        setScore(next.score);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    if (!canInteract) {
      onRequireAuth?.();
      return;
    }
    setBusy(true);
    try {
      const next = await onSave(post);
      if (next) setSaved(next.saved);
    } finally {
      setBusy(false);
    }
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(postUrl);
      toast.success(t('community.post.linkCopied'));
    } catch {
      toast.error(t('community.post.shareError'));
    }
  }

  function handleReport() {
    if (!canInteract) {
      onRequireAuth?.();
      return;
    }
    setReportOpen(true);
  }

  return (
    <article className="rounded-card border border-stone bg-white p-4 shadow-sm transition-colors hover:border-gold-400/60 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-gold-300/40 sm:p-5">
      <div className="flex gap-3 sm:gap-4">
        <VoteButton
          score={score}
          voted={voted}
          onVote={handleVote}
          disabled={busy}
          compact={compact}
          className="shrink-0 pt-1"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-charcoal-800/80 dark:text-ivory/80">
            {post.board && (
              <Link
                to={`/community?board=${post.board.slug}`}
                className="rounded-full bg-sage-100 px-2.5 py-1 font-semibold text-charcoal-800 hover:bg-sage-200 dark:bg-sage-500/15 dark:text-sage-200"
              >
                c/{post.board.slug}
              </Link>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Link to={`/community/u/${post.author.username || post.author.id}`} className="font-medium text-charcoal-900 hover:underline dark:text-ivory">
                {post.author.username ? `u/${post.author.username}` : post.author.name}
              </Link>
              {post.official && (
                <span className="inline-flex items-center gap-1 rounded-control bg-gold-100 px-1.5 py-0.5 text-[10px] font-semibold text-charcoal-800 dark:bg-gold-500/15 dark:text-gold-200">
                  <ShieldCheck size={11} aria-hidden="true" />
                  {t('community.post.official')}
                </span>
              )}
              {post.isDemo && (
                <span className="rounded-control border border-sage-400/40 px-1.5 py-0.5 text-[10px] font-semibold text-charcoal-700 dark:text-sage-200">
                  {t('community.post.demo')}
                </span>
              )}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.createdAt}>{relativeTime(post.createdAt, i18n.language)}</time>
            {post.editedAt && <span className="italic">{t('community.post.edited')}</span>}
            <span className="rounded-control border border-stone px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider dark:border-white/15">
              {post.language}
            </span>
            {post.destinationName && (
              <span className="inline-flex items-center gap-1 rounded-control bg-ivory px-1.5 py-0.5 text-[10px] font-medium text-charcoal-800 dark:bg-white/10 dark:text-ivory">
                <MapPin size={10} aria-hidden="true" />
                {post.destinationName}
              </span>
            )}
            {post.type === 'question' && (
              <span className="rounded-control bg-charcoal-950 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ivory dark:bg-white dark:text-charcoal-950">
                {t('community.types.question')}
              </span>
            )}
          </div>

          <Link to={`/community/post/${post.id}`} className="mt-2 block">
            <h2 className={`font-display font-semibold leading-snug text-charcoal-950 hover:text-charcoal-700 dark:text-ivory dark:hover:text-gold-300 ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
              {post.title}
            </h2>
          </Link>

          {!compact && post.excerpt && (
            <p className="mt-1.5 line-clamp-3 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">
              {post.excerpt}
            </p>
          )}

          {!compact && post.images?.length > 0 && (
            <Link to={`/community/post/${post.id}`} className={`mt-3 grid gap-1.5 overflow-hidden rounded-control ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`} aria-label={t('community.post.openImages', { count: post.images.length })}>
              {post.images.slice(0, 4).map((image) => (
                <img
                  key={image.url}
                  src={image.url}
                  alt={image.alt}
                  loading="lazy"
                  className={`w-full object-cover ${post.images.length === 1 ? 'max-h-72' : 'h-32 sm:h-36'}`}
                />
              ))}
            </Link>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1 text-xs font-medium text-charcoal-800/80 dark:text-ivory/80">
            <Link to={`/community/post/${post.id}#comments`} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
              <MessageSquare size={15} aria-hidden="true" />
              {t('community.post.comments', { count: post.commentsCount })}
              <span className="sr-only">({formatCount(post.commentsCount)})</span>
            </Link>
            <button type="button" onClick={handleSave} aria-pressed={saved} className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5 ${saved ? 'text-charcoal-700 dark:text-gold-300' : ''}`}>
              <Bookmark size={15} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
              {saved ? t('community.post.saved') : t('community.post.save')}
            </button>
            <button type="button" onClick={handleShare} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
              <Share2 size={15} aria-hidden="true" />
              {t('community.post.share')}
            </button>
            <button type="button" onClick={handleReport} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
              <Flag size={15} aria-hidden="true" />
              {t('community.post.report')}
            </button>
            {post.official && <Sparkles size={13} className="ms-auto text-charcoal-700 dark:text-gold-300" aria-hidden="true" />}
          </div>
        </div>
      </div>

      {reportOpen && (
        <ReportDialog open={reportOpen} targetType="post" targetId={post.id} onClose={() => setReportOpen(false)} />
      )}
    </article>
  );
}
