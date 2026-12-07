import ScrollTitle from '../../components/common/ScrollTitle';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Award, MessageSquare, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import PostCard from '../../components/community/PostCard';
import PostSkeleton from '../../components/community/PostSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { relativeTime } from '../../utils/relativeTime';

const TABS = ['posts', 'comments', 'saved'];

export default function CommunityProfile() {
  const { username } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState('posts');

  const load = useCallback(async () => {
    setError(false);
    try {
      const response = await api.get(`/community/u/${username}`);
      setData(response.data.data);
      if (!response.data.data.profile.isOwner && tab === 'saved') setTab('posts');
    } catch {
      setError(true);
    }
  }, [username, tab]);

  useEffect(() => {
    load();
  }, [load]);

  function requireAuth() {
    toast(t('community.loginPrompt'));
    navigate('/login');
  }

  async function votePost(post) {
    if (!token) {
      requireAuth();
      return null;
    }
    try {
      const { data: response } = await api.post(`/community/posts/${post.id}/vote`);
      return response.data;
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.errorDefault'));
      return null;
    }
  }

  async function savePost(post) {
    if (!token) {
      requireAuth();
      return null;
    }
    try {
      const { data: response } = await api.post(`/community/posts/${post.id}/save`);
      const next = response.data;
      if (!next.saved) {
        setData((current) => (current ? { ...current, saved: current.saved.filter((item) => item.id !== post.id) } : current));
      }
      return next;
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.errorDefault'));
      return null;
    }
  }

  if (error) {
    return (
      <div className="page-shell py-10">
        <ErrorState message={t('community.profile.loadError')} onRetry={load} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page-shell py-8">
        <PostSkeleton count={2} />
      </div>
    );
  }

  const { profile, posts, comments, saved } = data;
  const tabs = profile.isOwner ? TABS : TABS.filter((value) => value !== 'saved');

  return (
    <div className="page-shell py-6 sm:py-8">
      <header className="rounded-card border border-stone bg-white p-6 dark:border-white/10 dark:bg-white/[0.04] sm:p-8">
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-500 font-display text-2xl font-semibold text-charcoal-950">
            {(profile.name || 'T')[0].toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <ScrollTitle as="h1" className="font-display text-3xl font-semibold">{profile.name}</ScrollTitle>
            <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">
              u/{profile.username || profile.id}
              {profile.joinedAt && <> · {t('community.profile.joined', { date: new Date(profile.joinedAt).toLocaleDateString(i18n.language) })}</>}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.badges?.includes('official') && (
                <span className="inline-flex items-center gap-1 rounded-control bg-gold-100 px-2 py-1 text-xs font-semibold text-charcoal-800 dark:bg-gold-500/15 dark:text-gold-200">
                  <ShieldCheck size={13} aria-hidden="true" />
                  {t('community.profile.badges.official')}
                </span>
              )}
              {profile.badges?.includes('demo') && (
                <span className="inline-flex items-center gap-1 rounded-control border border-sage-400/40 px-2 py-1 text-xs font-semibold text-charcoal-700 dark:text-sage-200">
                  <Sparkles size={13} aria-hidden="true" />
                  {t('community.post.demo')}
                </span>
              )}
            </div>
          </div>
          <dl className="flex gap-6">
            <div className="text-center">
              <dt className="text-xs uppercase tracking-wider text-charcoal-800/80 dark:text-ivory/80">{t('community.profile.posts')}</dt>
              <dd className="font-display text-2xl font-semibold">{profile.stats.posts}</dd>
            </div>
            <div className="text-center">
              <dt className="text-xs uppercase tracking-wider text-charcoal-800/80 dark:text-ivory/80">{t('community.profile.comments')}</dt>
              <dd className="font-display text-2xl font-semibold">{profile.stats.comments}</dd>
            </div>
            <div className="text-center">
              <dt className="text-xs uppercase tracking-wider text-charcoal-800/80 dark:text-ivory/80">{t('community.profile.upvotes')}</dt>
              <dd className="flex items-center justify-center gap-1 font-display text-2xl font-semibold">
                <Award size={18} className="text-charcoal-700 dark:text-gold-300" aria-hidden="true" />
                {profile.stats.upvotesReceived}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mt-6 flex gap-2 border-b border-stone pb-3 dark:border-white/10" role="tablist" aria-label={t('community.profile.tabsLabel')}>
        {tabs.map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={`rounded-control px-4 py-2 text-sm font-semibold ${tab === value ? 'bg-charcoal-950 text-ivory dark:bg-white dark:text-charcoal-950' : 'text-charcoal-800/80 hover:bg-black/5 dark:text-ivory/80 dark:hover:bg-white/10'}`}
          >
            {t(`community.profile.tabs.${value}`)}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === 'posts' && (
          posts.length ? (
            <div className="space-y-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} onVote={votePost} onSave={savePost} canInteract={Boolean(token)} onRequireAuth={requireAuth} />
              ))}
            </div>
          ) : (
            <EmptyState icon={MessageSquare} title={t('community.profile.noPosts')} description={t('community.profile.noPostsBody')} />
          )
        )}

        {tab === 'comments' && (
          comments.length ? (
            <ul className="space-y-3">
              {comments.map((comment) => (
                <li key={comment.id} className="rounded-card border border-stone bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-xs text-charcoal-800/80 dark:text-ivory/80">
                    {relativeTime(comment.createdAt, i18n.language)} · {t('community.profile.score', { count: comment.score })}
                  </p>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-charcoal-900 dark:text-ivory/90">{comment.body}</p>
                  {comment.post && (
                    <Link to={`/community/post/${comment.post.id}#comment-${comment.id}`} className="mt-2 inline-block text-xs font-semibold text-charcoal-700 underline dark:text-gold-300">
                      {t('community.profile.onPost', { title: comment.post.title })}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={MessageSquare} title={t('community.profile.noComments')} description={t('community.profile.noCommentsBody')} />
          )
        )}

        {tab === 'saved' && profile.isOwner && (
          saved.length ? (
            <div className="space-y-3">
              {saved.map((post) => (
                <PostCard key={post.id} post={post} onVote={votePost} onSave={savePost} canInteract={Boolean(token)} onRequireAuth={requireAuth} />
              ))}
            </div>
          ) : (
            <EmptyState icon={MessageSquare} title={t('community.profile.noSaved')} description={t('community.profile.noSavedBody')} />
          )
        )}
      </div>
    </div>
  );
}
