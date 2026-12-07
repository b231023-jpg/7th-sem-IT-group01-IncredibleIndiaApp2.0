import ScrollTitle from '../../components/common/ScrollTitle';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ArrowUp, LayoutGrid, List, Menu, MessageSquare, PenLine, SlidersHorizontal } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import { LANGUAGES } from '../../i18n';
import BoardSidebar from '../../components/community/BoardSidebar';
import BoardDrawer from '../../components/community/BoardDrawer';
import CommunityRightPanel from '../../components/community/CommunityRightPanel';
import PostCard from '../../components/community/PostCard';
import PostSkeleton from '../../components/community/PostSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

const SORTS = ['hot', 'new', 'top'];
const RANGES = ['day', 'week', 'month', 'all'];

export default function CommunityFeed() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const boardSlug = searchParams.get('board') || '';
  const sort = SORTS.includes(searchParams.get('sort')) ? searchParams.get('sort') : 'hot';
  const range = RANGES.includes(searchParams.get('t')) ? searchParams.get('t') : 'week';

  const [boards, setBoards] = useState([]);
  const [board, setBoard] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [posts, setPosts] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState('card');
  const [filters, setFilters] = useState({ type: '', language: '', destination: '' });
  const [showBackTop, setShowBackTop] = useState(false);

  const sentinelRef = useRef(null);
  const requestRef = useRef(0);

  const requireAuth = useCallback(() => {
    toast(t('community.loginPrompt'));
    navigate('/login');
  }, [navigate, t]);

  useEffect(() => {
    api.get('/community/boards').then(({ data }) => setBoards(data.data || [])).catch(() => setBoards([]));
    api.get('/destinations', { params: { limit: 100 } }).then(({ data }) => setDestinations(data.data || [])).catch(() => setDestinations([]));
  }, []);

  useEffect(() => {
    if (!boardSlug) {
      setBoard(null);
      return;
    }
    api.get(`/community/boards/${boardSlug}`).then(({ data }) => setBoard(data.data)).catch(() => setBoard(null));
  }, [boardSlug]);

  const loadPage = useCallback(
    async ({ nextCursor = null, append = false } = {}) => {
      const requestId = requestRef.current + 1;
      requestRef.current = requestId;
      if (append) setLoadingMore(true);
      else {
        setPosts(null);
        setError(false);
      }
      try {
        const params = { sort, limit: 12 };
        if (sort === 'top') params.t = range;
        if (boardSlug) params.board = boardSlug;
        if (filters.type) params.type = filters.type;
        if (filters.language) params.language = filters.language;
        if (filters.destination) params.destination = filters.destination;
        if (nextCursor) params.cursor = nextCursor;
        const { data } = await api.get('/community/posts', { params });
        if (requestRef.current !== requestId) return;
        setPosts((current) => (append && current ? [...current, ...data.data] : data.data));
        setCursor(data.nextCursor || null);
      } catch {
        if (requestRef.current === requestId) setError(true);
      } finally {
        if (requestRef.current === requestId) setLoadingMore(false);
      }
    },
    [sort, range, boardSlug, filters]
  );

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !cursor || loadingMore) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadPage({ nextCursor: cursor, append: true });
      },
      { rootMargin: '240px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cursor, loadingMore, loadPage]);

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  async function votePost(post) {
    try {
      const { data } = await api.post(`/community/posts/${post.id}/vote`);
      return data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.errorDefault'));
      return null;
    }
  }

  async function savePost(post) {
    try {
      const { data } = await api.post(`/community/posts/${post.id}/save`);
      return data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.errorDefault'));
      return null;
    }
  }

  function openCreate() {
    if (!token) {
      requireAuth();
      return;
    }
    navigate(boardSlug ? `/community/new?board=${boardSlug}` : '/community/new');
  }

  return (
    <div className="page-shell py-6 pb-24 sm:py-8 sm:pb-8">
      <header className="mb-5">
        <p className="eyebrow">{t('community.feed.eyebrow')}</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <ScrollTitle as="h1" className="display-title !text-3xl sm:!text-4xl">{t('community.feed.title')}</ScrollTitle>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">
              {t('community.feed.subtitle')}
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[240px_minmax(0,1fr)_300px]">
        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--navbar-height,72px)+1.5rem)] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-card border border-stone bg-white p-3 dark:border-white/10 dark:bg-white/[0.04]">
            <BoardSidebar boards={boards} activeSlug={boardSlug} />
          </div>
        </aside>

        <main className="min-w-0">
          <div className="sticky top-[var(--navbar-height,72px)] z-20 -mx-4 border-b border-stone bg-white/95 px-4 py-2 backdrop-blur-sm dark:border-white/10 dark:bg-charcoal-950/95 sm:mx-0 sm:rounded-card sm:border sm:px-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setDrawerOpen(true)} className="btn-ghost !min-h-[38px] !px-2 lg:hidden" aria-label={t('community.boards.drawerTitle')}>
                <Menu size={18} aria-hidden="true" />
              </button>
              <div className="flex gap-1 rounded-control bg-ivory/60 p-1 dark:bg-white/10" role="tablist" aria-label={t('community.feed.sortLabel')}>
                {SORTS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={sort === value}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      if (value === 'hot') next.delete('sort');
                      else next.set('sort', value);
                      if (value === 'top') next.set('t', range);
                      setSearchParams(next, { replace: true });
                    }}
                    className={`rounded-control px-3 py-1.5 text-sm font-semibold transition-colors ${
                      sort === value ? 'bg-white text-charcoal-950 shadow-sm dark:bg-charcoal-950 dark:text-ivory' : 'text-charcoal-800/80 dark:text-ivory/80'
                    }`}
                  >
                    {t(`community.feed.sort.${value}`)}
                  </button>
                ))}
              </div>
              {sort === 'top' && (
                <select
                  value={range}
                  onChange={(event) => setParam('t', event.target.value)}
                  aria-label={t('community.feed.rangeLabel')}
                  className="input !min-h-[38px] !w-auto !py-1.5 text-sm"
                >
                  {RANGES.map((value) => (
                    <option key={value} value={value}>{t(`community.feed.range.${value}`)}</option>
                  ))}
                </select>
              )}
              <div className="ms-auto flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setView('card')}
                  aria-pressed={view === 'card'}
                  aria-label={t('community.feed.cardView')}
                  className={`btn-ghost !min-h-[38px] !px-2 ${view === 'card' ? 'bg-black/5 dark:bg-white/10' : ''}`}
                >
                  <LayoutGrid size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('compact')}
                  aria-pressed={view === 'compact'}
                  aria-label={t('community.feed.compactView')}
                  className={`btn-ghost !min-h-[38px] !px-2 ${view === 'compact' ? 'bg-black/5 dark:bg-white/10' : ''}`}
                >
                  <List size={17} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 pb-1">
              <SlidersHorizontal size={14} className="text-charcoal-800/80 dark:text-ivory/60" aria-hidden="true" />
              <select value={filters.type} onChange={(event) => setFilters((current) => ({ ...current, type: event.target.value }))} aria-label={t('community.feed.typeFilter')} className="input !min-h-[34px] !w-auto !py-1 text-xs">
                <option value="">{t('community.feed.allTypes')}</option>
                {['story', 'question', 'tip', 'photo', 'trip-report'].map((value) => (
                  <option key={value} value={value}>{t(`community.types.${value}`)}</option>
                ))}
              </select>
              <select value={filters.language} onChange={(event) => setFilters((current) => ({ ...current, language: event.target.value }))} aria-label={t('community.feed.languageFilter')} className="input !min-h-[34px] !w-auto !py-1 text-xs">
                <option value="">{t('community.feed.allLanguages')}</option>
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>{language.native}</option>
                ))}
              </select>
              <select value={filters.destination} onChange={(event) => setFilters((current) => ({ ...current, destination: event.target.value }))} aria-label={t('community.feed.destinationFilter')} className="input !min-h-[34px] !max-w-[12rem] !py-1 text-xs">
                <option value="">{t('community.feed.allDestinations')}</option>
                {destinations.map((destination) => (
                  <option key={destination._id} value={destination._id}>{destination.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {error && <ErrorState message={t('community.feed.error')} onRetry={() => loadPage()} />}
            {!error && !posts && <PostSkeleton count={4} />}
            {!error && posts && posts.length === 0 && (
              <EmptyState
                icon={MessageSquare}
                title={board ? t('community.feed.emptyBoardTitle', { name: board.name }) : t('community.feed.emptyTitle')}
                description={t('community.feed.emptyBody')}
                action={<button type="button" onClick={openCreate} className="btn-primary">{t('community.feed.newPost')}</button>}
              />
            )}
            {!error &&
              posts &&
              posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  compact={view === 'compact'}
                  onVote={votePost}
                  onSave={savePost}
                  canInteract={Boolean(token)}
                  onRequireAuth={requireAuth}
                />
              ))}
            {loadingMore && <PostSkeleton count={2} />}
            <div ref={sentinelRef} aria-hidden="true" />
          </div>
        </main>

        <div className="hidden md:block">
          <div className="sticky top-[calc(var(--navbar-height,72px)+1.5rem)]">
            <CommunityRightPanel board={board} onCreate={openCreate} />
          </div>
        </div>
      </div>

      <BoardDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} boards={boards} activeSlug={boardSlug} />

      <button
        type="button"
        onClick={openCreate}
        className="fixed bottom-6 end-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gold-500 text-charcoal-950 shadow-raise transition-transform hover:scale-105 sm:hidden"
        aria-label={t('community.feed.newPost')}
      >
        <PenLine size={22} aria-hidden="true" />
      </button>

      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 start-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-stone bg-white text-charcoal-950 shadow-raise dark:border-white/15 dark:bg-charcoal-900 dark:text-ivory"
          aria-label={t('community.feed.backToTop')}
        >
          <ArrowUp size={19} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
