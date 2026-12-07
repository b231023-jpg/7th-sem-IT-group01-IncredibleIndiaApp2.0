import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp, Flag, Pencil, Reply, Trash2 } from 'lucide-react';
import VoteButton from './VoteButton';
import ReportDialog from './ReportDialog';
import { relativeTime } from '../../utils/relativeTime';

function CommentForm({ initial = '', placeholder, submitLabel, onSubmit, onCancel, busy }) {
  const { t } = useTranslation();
  const [value, setValue] = useState(initial);

  return (
    <form
      className="mt-2"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!value.trim()) return;
        const ok = await onSubmit(value);
        if (ok) setValue('');
      }}
    >
      <textarea
        aria-label={placeholder}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        rows={3}
        maxLength={3000}
        className="input resize-y text-sm"
      />
      <div className="mt-2 flex justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost !min-h-[36px] !py-1.5 text-sm">
            {t('common.cancel')}
          </button>
        )}
        <button type="submit" disabled={busy} className="btn-primary !min-h-[36px] !py-1.5 text-sm">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function CommentItem({ comment, onVote, onReply, onEdit, onDelete, onRequireAuth, canInteract, busy }) {
  const { t, i18n } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showAllReplies, setShowAllReplies] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [score, setScore] = useState(comment.score);
  const [voted, setVoted] = useState(Boolean(comment.viewer?.voted));
  const isOwner = Boolean(comment.viewer?.isAuthor);

  const replies = comment.replies || [];
  const visibleReplies = showAllReplies ? replies : replies.slice(0, 2);

  async function vote() {
    if (!canInteract) {
      onRequireAuth?.();
      return;
    }
    const next = await onVote(comment);
    if (next) {
      setVoted(next.voted);
      setScore(next.score);
    }
  }

  return (
    <article id={`comment-${comment.id}`} className="scroll-mt-28 rounded-card border border-stone bg-white p-4 target:ring-2 target:ring-gold-500 dark:border-white/10 dark:bg-white/[0.04]">
      <div className="flex gap-3">
        <VoteButton score={score} voted={voted} onVote={vote} compact className="shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-800/80 dark:text-ivory/80">
            {comment.author?.username ? (
              <Link to={`/community/u/${comment.author.username}`} className="font-semibold text-charcoal-900 hover:underline dark:text-ivory">
                u/{comment.author.username}
              </Link>
            ) : (
              <span className="font-semibold italic">{t('community.comments.deletedAuthor')}</span>
            )}
            {comment.isDemo && (
              <span className="rounded-control border border-sage-400/40 px-1.5 py-0.5 text-[10px] font-semibold text-charcoal-700 dark:text-sage-200">
                {t('community.post.demo')}
              </span>
            )}
            <time dateTime={comment.createdAt}>{relativeTime(comment.createdAt, i18n.language)}</time>
            {comment.editedAt && <span className="italic">{t('community.post.edited')}</span>}
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              className="ms-auto inline-flex items-center gap-1 rounded-control px-1.5 py-0.5 hover:bg-black/5 dark:hover:bg-white/5"
              aria-expanded={!collapsed}
            >
              {collapsed ? <ChevronDown size={13} aria-hidden="true" /> : <ChevronUp size={13} aria-hidden="true" />}
              {collapsed ? t('community.comments.expand') : t('community.comments.collapse')}
            </button>
          </div>

          {!collapsed && (
            <>
              {comment.deleted ? (
                <p className="mt-2 text-sm italic text-charcoal-800/80 dark:text-ivory/70">{t('community.comments.deleted')}</p>
              ) : editing ? (
                <CommentForm
                  initial={comment.body}
                  placeholder={t('community.comments.editPlaceholder')}
                  submitLabel={t('common.save')}
                  busy={busy}
                  onSubmit={async (body) => {
                    const ok = await onEdit(comment, body);
                    if (ok) setEditing(false);
                    return ok;
                  }}
                  onCancel={() => setEditing(false)}
                />
              ) : (
                <div
                  className="mt-2 break-words text-sm leading-6 text-charcoal-900 dark:text-ivory/90 [&_a]:font-medium [&_a]:text-charcoal-700 [&_a]:underline dark:[&_a]:text-gold-300 [&_li]:ms-5 [&_ol]:my-2 [&_ol]:list-decimal [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc"
                  dangerouslySetInnerHTML={{ __html: comment.bodyHtml }}
                />
              )}

              {!comment.deleted && (
                <div className="mt-1 flex flex-wrap items-center gap-1 text-xs font-medium text-charcoal-800/80 dark:text-ivory/80">
                  <button type="button" onClick={() => (canInteract ? setReplying((value) => !value) : onRequireAuth?.())} className="inline-flex min-h-[34px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
                    <Reply size={13} aria-hidden="true" />
                    {t('community.comments.reply')}
                  </button>
                  {isOwner && (
                    <>
                      <button type="button" onClick={() => setEditing(true)} className="inline-flex min-h-[34px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
                        <Pencil size={13} aria-hidden="true" />
                        {t('common.edit')}
                      </button>
                      <button type="button" onClick={() => onDelete(comment)} className="inline-flex min-h-[34px] items-center gap-1.5 rounded-control px-2 text-danger-700 hover:bg-danger-500/10 dark:text-danger-300">
                        <Trash2 size={13} aria-hidden="true" />
                        {t('common.delete')}
                      </button>
                    </>
                  )}
                  <button type="button" onClick={() => (canInteract ? setReportOpen(true) : onRequireAuth?.())} className="inline-flex min-h-[34px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
                    <Flag size={13} aria-hidden="true" />
                    {t('community.post.report')}
                  </button>
                </div>
              )}

              {replying && (
                <CommentForm
                  placeholder={t('community.comments.replyPlaceholder')}
                  submitLabel={t('community.comments.submit')}
                  busy={busy}
                  onSubmit={async (body) => {
                    const ok = await onReply(comment, body);
                    if (ok) setReplying(false);
                    return ok;
                  }}
                  onCancel={() => setReplying(false)}
                />
              )}

              {reportOpen && (
                <ReportDialog open={reportOpen} targetType="comment" targetId={comment.id} onClose={() => setReportOpen(false)} />
              )}

              {replies.length > 0 && (
                <div className="mt-3 space-y-3 border-s border-stone ps-3 dark:border-white/10 sm:ps-4">
                  {visibleReplies.map((reply) => (
                    <CommentItem
                      key={reply.id}
                      comment={reply}
                      onVote={onVote}
                      onReply={onReply}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onRequireAuth={onRequireAuth}
                      canInteract={canInteract}
                      busy={busy}
                    />
                  ))}
                  {!showAllReplies && replies.length > 2 && (
                    <button type="button" onClick={() => setShowAllReplies(true)} className="btn-ghost !min-h-[34px] !py-1 text-xs">
                      {t('community.comments.loadMore', { count: replies.length - 2 })}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default function CommentTree({ comments = [], ...props }) {
  const { t } = useTranslation();
  if (!comments.length) {
    return (
      <p className="rounded-card border border-dashed border-stone bg-white/50 p-6 text-center text-sm text-charcoal-800/80 dark:border-white/15 dark:bg-white/[0.02] dark:text-ivory/80">
        {t('community.comments.empty')}
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} {...props} />
      ))}
    </div>
  );
}
