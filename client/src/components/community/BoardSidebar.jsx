import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Compass, Flame, Layers, Search, Sparkles } from 'lucide-react';

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-control px-2 py-2 text-xs font-bold uppercase tracking-[0.18em] text-charcoal-800/80 hover:bg-black/5 dark:text-ivory/80 dark:hover:bg-white/5"
      >
        {title}
        <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <div className="mt-1 space-y-0.5">{children}</div>}
    </div>
  );
}

function BoardLink({ to, active, children }) {
  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center justify-between gap-2 rounded-control px-3 py-2 text-sm transition-colors ${
        active
          ? 'bg-charcoal-950 text-ivory dark:bg-white dark:text-charcoal-950'
          : 'text-charcoal-800/80 hover:bg-black/5 dark:text-ivory/80 dark:hover:bg-white/5'
      }`}
    >
      {children}
    </Link>
  );
}

export default function BoardSidebar({ boards = [], activeSlug = '', onNavigate }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return boards;
    return boards.filter((board) => board.name.toLowerCase().includes(term) || board.slug.includes(term));
  }, [boards, query]);

  const stateBoards = filtered.filter((board) => board.kind === 'state');
  const themeBoards = filtered.filter((board) => board.kind === 'theme');

  return (
    <nav aria-label={t('community.boards.navLabel')} className="space-y-3">
      <div className="relative">
        <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-charcoal-800/80 dark:text-ivory/60" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('community.boards.search')}
          aria-label={t('community.boards.search')}
          className="input !min-h-[40px] !py-2 ps-9 text-sm"
        />
      </div>

      <div className="space-y-0.5">
        <BoardLink to="/community" active={!activeSlug} onClick={onNavigate}>
          <span className="flex items-center gap-2"><Compass size={15} aria-hidden="true" />{t('community.boards.home')}</span>
        </BoardLink>
        <BoardLink to="/community?sort=top&t=week" active={false} onClick={onNavigate}>
          <span className="flex items-center gap-2"><Flame size={15} aria-hidden="true" />{t('community.boards.popular')}</span>
        </BoardLink>
        <BoardLink to="/community?sort=new" active={false} onClick={onNavigate}>
          <span className="flex items-center gap-2"><Layers size={15} aria-hidden="true" />{t('community.boards.all')}</span>
        </BoardLink>
      </div>

      <Section title={t('community.boards.states')}>
        {stateBoards.length === 0 && (
          <p className="px-3 py-2 text-xs text-charcoal-800/80 dark:text-ivory/80">{t('community.boards.noMatch')}</p>
        )}
        {stateBoards.map((board) => (
          <BoardLink key={board.id} to={`/community?board=${board.slug}`} active={activeSlug === board.slug} onClick={onNavigate}>
            <span className="truncate">c/{board.slug}</span>
            <span className="text-[11px] tabular-nums opacity-70">{board.postsCount}</span>
          </BoardLink>
        ))}
      </Section>

      <Section title={t('community.boards.themes')}>
        {themeBoards.length === 0 && (
          <p className="px-3 py-2 text-xs text-charcoal-800/80 dark:text-ivory/80">{t('community.boards.noMatch')}</p>
        )}
        {themeBoards.map((board) => (
          <BoardLink key={board.id} to={`/community?board=${board.slug}`} active={activeSlug === board.slug} onClick={onNavigate}>
            <span className="flex min-w-0 items-center gap-1.5 truncate">
              {board.official && <Sparkles size={12} aria-hidden="true" className="shrink-0 text-charcoal-700 dark:text-gold-300" />}
              <span className="truncate">c/{board.slug}</span>
            </span>
            <span className="text-[11px] tabular-nums opacity-70">{board.postsCount}</span>
          </BoardLink>
        ))}
      </Section>
    </nav>
  );
}
