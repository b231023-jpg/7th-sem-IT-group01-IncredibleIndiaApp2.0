import ScrollTitle from '../../components/common/ScrollTitle';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ArrowLeft, Bookmark, Flag, MapPin, Pencil, Share2, ShieldCheck, Trash2 } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import PhotoGallery from '../../components/common/PhotoGallery';
import VoteButton from '../../components/community/VoteButton';
import CommentTree from '../../components/community/CommentTree';
import ReportDialog from '../../components/community/ReportDialog';
import PostSkeleton from '../../components/community/PostSkeleton';
import ErrorState from '../../components/common/ErrorState';
import { relativeTime } from '../../utils/relativeTime';

const COMMENT_SORTS = ['best', 'new', 'old'];

export default function PostDetail() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { token, user } = useAuthStore();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState(null);
  const [commentSort, setCommentSort] = useState('best');
  const [error, setError] = useState(false);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [voted, setVoted] = useState(false);
  const [score, setScore] = useState(0);
  const commentsRef = useRef(null);

  const loadPost = useCallback(async () => {
    setError(false);
    try {
      const { data } = await api.get(`/community/posts/${id}`);
      setPost(data.data);
      setSaved(Boolean(data.data.viewer?.saved));
      setVoted(Boolean(data.data.viewer?.voted));
      setScore(data.data.score);
    } catch {
      setError(true);
    }
  }, [id]);

  const loadComments = useCallback(async () => {
    try {
      const { data } = await api.get(`/community/posts/${id}/comments`, { params: { sort: commentSort } });
      setComments(data.data);
    } catch {
      setComments([]);
    }
  }, [id, commentSort]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  useEffect(() => {
    if (!comments || !window.location.hash.startsWith('#comment-')) return;
    const node = document.querySelector(window.location.hash);
    if (node) node.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [comments]);

  function requireAuth() {
    toast(t('community.loginPrompt'));
    navigate('/login');
  }

  async function votePost() {
    if (!token) return requireAuth();
    setBusy(true);
    try {
      const { data } = await api.post(`/community/posts/${id}/vote`);
      setVoted(data.data.voted);
      setScore(data.data.score);
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.errorDefault'));
    } finally {
      setBusy(false);
    }
  }

  async function toggleSave() {
    if (!token) return requireAuth();
    try {
      const { data } = await api.post(`/community/posts/${id}/save`);
      setSaved(data.data.saved);
      toast.success(data.data.saved ? t('community.post.savedToast') : t('community.post.unsavedToast'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.errorDefault'));
    }
    return null;
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href.split('#')[0]);
      toast.success(t('community.post.linkCopied'));
    } catch {
      toast.error(t('community.post.shareError'));
    }
  }

  async function deletePost() {
    if (!window.confirm(t('community.post.deleteConfirm'))) return;
    try {
      await api.delete(`/community/posts/${id}`);
      toast.success(t('community.post.deleted'));
      navigate('/community');
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.errorDefault'));
    }
  }

  async function submitReply(event) {
    event.preventDefault();
    if (!token) return requireAuth();
    if (!reply.trim()) return;
    setBusy(true);
    try {
      await api.post(`/community/posts/${id}/comments`, { body: reply });
      setReply('');
      await Promise.all([loadComments(), loadPost()]);
      toast.success(t('community.comments.posted'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('community.comments.error'));
    } finally {
      setBusy(false);
    }
  }

  async function voteComment(comment) {
    if (!token) {
      requireAuth();
      return null;
    }
    try {
      const { data } = await api.post(`/community/comments/${comment.id}/vote`);
      return data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.errorDefault'));
      return null;
    }
  }

  async function replyToComment(comment, body) {
    if (!token) {
      requireAuth();
      return false;
    }
    try {
      await api.post(`/community/posts/${id}/comments`, { body, parentId: comment.id });
      await Promise.all([loadComments(), loadPost()]);
      toast.success(t('community.comments.posted'));
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || t('community.comments.error'));
      return false;
    }
  }

  async function editComment(comment, body) {
    try {
      await api.put(`/community/comments/${comment.id}`, { body });
      await loadComments();
      toast.success(t('community.comments.updated'));
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || t('community.comments.error'));
      return false;
    }
  }

  async function deleteComment(comment) {
    if (!window.confirm(t('community.comments.deleteConfirm'))) return;
    try {
      await api.delete(`/community/comments/${comment.id}`);
      await Promise.all([loadComments(), loadPost()]);
      toast.success(t('community.comments.deletedToast'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('community.comments.error'));
    }
  }

  if (error) {
    return (
      <div className="page-shell py-10">
        <ErrorState message={t('community.post.loadError')} onRetry={loadPost} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="page-shell py-8">
        <PostSkeleton count={2} />
      </div>
    );
  }

  const isAuthor = Boolean(user && post.author.id === String(user._id || user.id));
  const images = post.images?.map((image) => ({ url: image.url, alt: image.alt })) || [];

  return (
    <div className="page-shell py-6 sm:py-8">
      <Link to={post.board ? `/community?board=${post.board.slug}` : '/community'} className="btn-ghost !px-0 text-sm">
        <ArrowLeft size={15} aria-hidden="true" className="rtl:rotate-180" />
        {t('community.post.back')}
      </Link>

      <div className="mt-3 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <main className="min-w-0">
          <article className="rounded-card border border-stone bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-7">
            <div className="flex gap-3 sm:gap-5">
              <VoteButton score={score} voted={voted} onVote={votePost} disabled={busy} className="shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-charcoal-800/80 dark:text-ivory/80">
                  {post.board && (
                    <Link to={`/community?board=${post.board.slug}`} className="rounded-full bg-sage-100 px-2.5 py-1 font-semibold text-charcoal-800 hover:bg-sage-200 dark:bg-sage-500/15 dark:text-sage-200">
                      c/{post.board.slug}
                    </Link>
                  )}
                  <Link to={`/community/u/${post.author.username || post.author.id}`} className="font-medium text-charcoal-900 hover:underline dark:text-ivory">
                    u/{post.author.username || post.author.name}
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
                  <time dateTime={post.createdAt}>{relativeTime(post.createdAt, i18n.language)}</time>
                  {post.editedAt && <span className="italic">{t('community.post.edited')}</span>}
                  <span className="rounded-control border border-stone px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider dark:border-white/15">{post.language}</span>
                  {post.destinationName && (
                    <span className="inline-flex items-center gap-1 rounded-control bg-ivory px-1.5 py-0.5 text-[10px] font-medium text-charcoal-800 dark:bg-white/10 dark:text-ivory">
                      <MapPin size={10} aria-hidden="true" />
                      {post.destinationName}
                    </span>
                  )}
                </div>

                <ScrollTitle as="h1" className="mt-3 font-display text-3xl font-semibold leading-snug text-charcoal-950 dark:text-ivory sm:text-4xl">
                  {post.title}
                </ScrollTitle>

                <div
                  className="mt-4 break-words text-base leading-7 text-charcoal-900 dark:text-ivory/90 [&_a]:font-medium [&_a]:text-charcoal-700 [&_a]:underline dark:[&_a]:text-gold-300 [&_li]:ms-5 [&_ol]:my-3 [&_ol]:list-decimal [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc"
                  dangerouslySetInnerHTML={{ __html: post.bodyHtml }}
                />

                {images.length > 0 && (
                  <div className="mt-5">
                    <PhotoGallery images={images} title={post.title} />
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-1 border-t border-stone pt-3 text-sm font-medium text-charcoal-800/80 dark:border-white/10 dark:text-ivory/80">
                  <a href="#comments" className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
                    {t('community.post.comments', { count: post.commentsCount })}
                  </a>
                  <button type="button" onClick={toggleSave} aria-pressed={saved} className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5 ${saved ? 'text-charcoal-700 dark:text-gold-300' : ''}`}>
                    <Bookmark size={16} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
                    {saved ? t('community.post.saved') : t('community.post.save')}
                  </button>
                  <button type="button" onClick={share} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
                    <Share2 size={16} aria-hidden="true" />
                    {t('community.post.share')}
                  </button>
                  {token ? (
                    <button type="button" onClick={() => setReportOpen(true)} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
                      <Flag size={16} aria-hidden="true" />
                      {t('community.post.report')}
                    </button>
                  ) : (
                    <button type="button" onClick={requireAuth} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-control px-2 hover:bg-black/5 dark:hover:bg-white/5">
                      <Flag size={16} aria-hidden="true" />
                      {t('community.post.report')}
                    </button>
                  )}
                  {isAuthor && (
                    <span className="ms-auto flex gap-1">
                      <Link to={`/community/new?edit=${post.id}`} className="btn-ghost !min-h-[40px] !px-2 text-sm">
                        <Pencil size={15} aria-hidden="true" />
                        {t('common.edit')}
                      </Link>
                      <button type="button" onClick={deletePost} className="btn-ghost !min-h-[40px] !px-2 text-sm text-danger-700 dark:text-danger-300">
                        <Trash2 size={15} aria-hidden="true" />
                        {t('common.delete')}
                      </button>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </article>

          <section id="comments" ref={commentsRef} className="mt-6 scroll-mt-24" aria-labelledby="comments-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ScrollTitle as="h2" id="comments-heading" className="font-display text-2xl font-semibold">
                {t('community.comments.title', { count: post.commentsCount })}
              </ScrollTitle>
              <div className="flex gap-1 rounded-control bg-ivory/60 p-1 dark:bg-white/10" role="tablist" aria-label={t('community.comments.sortLabel')}>
                {COMMENT_SORTS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={commentSort === value}
                    onClick={() => setCommentSort(value)}
                    className={`rounded-control px-2.5 py-1 text-xs font-semibold ${commentSort === value ? 'bg-white text-charcoal-950 shadow-sm dark:bg-charcoal-950 dark:text-ivory' : 'text-charcoal-800/80 dark:text-ivory/80'}`}
                  >
                    {t(`community.comments.sort.${value}`)}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={submitReply} className="mt-4 rounded-card border border-stone bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
              {token ? (
                <>
                  <label htmlFor="reply-body" className="sr-only">{t('community.comments.placeholder')}</label>
                  <textarea
                    id="reply-body"
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    rows={3}
                    maxLength={3000}
                    placeholder={t('community.comments.placeholder')}
                    className="input resize-y"
                  />
                  <div className="mt-2 flex justify-end">
                    <button type="submit" disabled={busy || !reply.trim()} className="btn-primary !min-h-[38px] !py-2 text-sm">
                      {t('community.comments.submit')}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-charcoal-800/80 dark:text-ivory/80">
                  <Link to="/login" className="font-semibold text-charcoal-700 underline dark:text-gold-300">{t('community.comments.loginToReply')}</Link>{' '}
                  {t('community.comments.guestPrompt')}
                </p>
              )}
            </form>

            <div className="mt-4">
              {comments === null && <PostSkeleton count={2} />}
              {comments && (
                <CommentTree
                  comments={comments}
                  onVote={voteComment}
                  onReply={replyToComment}
                  onEdit={editComment}
                  onDelete={deleteComment}
                  onRequireAuth={requireAuth}
                  canInteract={Boolean(token)}
                  busy={busy}
                />
              )}
            </div>
          </section>
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--navbar-height,72px)+1.5rem)] rounded-card border border-stone bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="eyebrow !text-charcoal-800/80 dark:!text-gold-300">{t('community.panel.aboutBoard')}</p>
            <ScrollTitle as="h2" className="mt-2 font-display text-2xl font-semibold">{post.board?.name || t('community.feed.title')}</ScrollTitle>
            <Link to="/community/guidelines" className="btn-ghost mt-3 !px-0 text-sm">{t('community.panel.guidelines')}</Link>
          </div>
        </aside>
      </div>

      {reportOpen && <ReportDialog open={reportOpen} targetType="post" targetId={post.id} onClose={() => setReportOpen(false)} />}
    </div>
  );
}
