import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Archive, Flag, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../../services/api';
import CatalogueIntro from '../../components/common/CatalogueIntro';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import AdminConfirmDialog from '../../components/admin/AdminConfirmDialog';

const EMPTY_BOARD = { id: '', name: '', kind: 'theme', description: '', archived: false };

export default function AdminCommunity() {
  const { t } = useTranslation();
  const [queue, setQueue] = useState(null);
  const [boards, setBoards] = useState(null);
  const [error, setError] = useState(false);
  const [includeDemo, setIncludeDemo] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [boardForm, setBoardForm] = useState(EMPTY_BOARD);

  const load = useCallback(async () => {
    setError(false);
    try {
      const [queueResponse, boardsResponse] = await Promise.all([
        api.get('/admin/community/moderation', { params: includeDemo ? { includeDemo: 'true' } : {} }),
        api.get('/admin/community/boards'),
      ]);
      setQueue(queueResponse.data.data);
      setBoards(boardsResponse.data.data);
    } catch {
      setError(true);
    }
  }, [includeDemo]);

  useEffect(() => {
    load();
  }, [load]);

  async function moderate(item, action) {
    setBusy(true);
    try {
      await api.post('/admin/community/moderate', { targetType: item.targetType, targetId: item.targetId, action });
      toast.success(t('admin.community.actionDone'));
      setConfirm(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    } finally {
      setBusy(false);
    }
  }

  async function saveBoard(event) {
    event.preventDefault();
    if (!boardForm.name.trim()) return toast.error(t('admin.community.boardNameRequired'));
    try {
      const payload = {
        name: boardForm.name,
        kind: boardForm.kind,
        description: boardForm.description,
        archived: boardForm.archived,
      };
      if (boardForm.id) await api.put(`/admin/community/boards/${boardForm.id}`, payload);
      else await api.post('/admin/community/boards', payload);
      toast.success(t('admin.community.boardSaved'));
      setBoardForm(EMPTY_BOARD);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    }
  }

  async function toggleArchive(board) {
    try {
      await api.put(`/admin/community/boards/${board._id}`, { archived: !board.archived });
      toast.success(board.archived ? t('admin.community.boardRestored') : t('admin.community.boardArchived'));
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    }
  }

  if (error) return <ErrorState message={t('admin.loadError')} onRetry={load} />;
  if (!queue || !boards) return <SkeletonGrid count={4} />;

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.community.eyebrow')} title={t('admin.community.title')} subtitle={t('admin.community.subtitle')} />

      <label className="mt-6 flex w-fit items-center gap-2 rounded-control border border-stone bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-white/[0.04]">
        <input type="checkbox" checked={includeDemo} onChange={(event) => setIncludeDemo(event.target.checked)} className="h-4 w-4 accent-gold-500" />
        {t('admin.includeDemo')}
      </label>

      <section className="mt-8" aria-labelledby="moderation-heading">
        <h2 id="moderation-heading" className="flex items-center gap-2 font-display text-2xl font-semibold">
          <Flag size={19} className="text-danger-700 dark:text-danger-300" aria-hidden="true" />
          {t('admin.community.queueTitle')}
        </h2>
        {queue.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={ShieldCheck} title={t('admin.community.queueEmpty')} description={t('admin.community.queueEmptyBody')} />
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {queue.map((item) => (
              <article key={`${item.targetType}-${item.targetId}`} className="rounded-card border border-stone bg-white p-4 dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-control bg-charcoal-950 px-2 py-0.5 font-semibold uppercase tracking-wider text-ivory dark:bg-white dark:text-charcoal-950">{item.targetType}</span>
                  <span className={`rounded-control px-2 py-0.5 font-semibold uppercase tracking-wider ${item.status === 'active' ? 'bg-success-100 text-success-800 dark:bg-success-500/15 dark:text-success-200' : item.status === 'hidden' ? 'bg-warning-50 text-warning-900 dark:bg-warning-500/15 dark:text-warning-200' : 'bg-danger-50 text-danger-700 dark:bg-danger-500/15 dark:text-danger-300'}`}>{t(`admin.community.status.${item.status}`)}</span>
                  <span className="font-medium text-charcoal-800/80 dark:text-ivory/80">{t('admin.community.reports', { count: item.reportsCount })}</span>
                  {item.author.isDemo && <span className="inline-flex items-center gap-1 text-charcoal-700 dark:text-sage-200"><Sparkles size={12} aria-hidden="true" />{t('community.post.demo')}</span>}
                  {item.context && <span className="text-charcoal-800/80 dark:text-ivory/80">{item.context}</span>}
                </div>
                <p className="mt-2 font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">
                  {t('admin.community.author')}: u/{item.author.username || item.author.name}
                </p>
                {item.reports.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
                    {item.reports.map((report) => (
                      <li key={report.id} className="rounded-control bg-ivory px-2 py-1 text-charcoal-900 dark:bg-white/10 dark:text-ivory">
                        {t(`community.report.reasons.${report.reason}`)} · {report.status}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.status !== 'hidden' && <button type="button" onClick={() => moderate(item, 'hide')} disabled={busy} className="btn-secondary !min-h-[34px] !py-1.5 text-xs">{t('admin.community.hide')}</button>}
                  <button type="button" onClick={() => moderate(item, 'restore')} disabled={busy} className="btn-secondary !min-h-[34px] !py-1.5 text-xs">{t('admin.community.restore')}</button>
                  <button type="button" onClick={() => setConfirm({ item, action: 'remove' })} disabled={busy} className="btn-ghost !min-h-[34px] !py-1.5 text-xs text-danger-700 dark:text-danger-300">{t('admin.community.remove')}</button>
                  <button type="button" onClick={() => moderate(item, 'dismiss')} disabled={busy} className="btn-ghost !min-h-[34px] !py-1.5 text-xs">{t('admin.community.dismiss')}</button>
                  <button type="button" onClick={() => setConfirm({ item, action: 'block_author' })} disabled={busy} className="btn-ghost !min-h-[34px] !py-1.5 text-xs text-danger-700 dark:text-danger-300">{t('admin.community.blockAuthor')}</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10" aria-labelledby="boards-heading">
        <h2 id="boards-heading" className="font-display text-2xl font-semibold">{t('admin.community.boardsTitle')}</h2>
        <form onSubmit={saveBoard} className="mt-4 grid gap-3 rounded-card border border-stone bg-white p-4 dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="board-name" className="text-sm font-medium">{t('admin.community.boardName')}</label>
            <input id="board-name" value={boardForm.name} onChange={(event) => setBoardForm((current) => ({ ...current, name: event.target.value }))} maxLength={80} className="input mt-1" />
          </div>
          <div>
            <label htmlFor="board-kind" className="text-sm font-medium">{t('admin.community.boardKind')}</label>
            <select id="board-kind" value={boardForm.kind} onChange={(event) => setBoardForm((current) => ({ ...current, kind: event.target.value }))} className="input mt-1">
              <option value="state">{t('admin.community.kindState')}</option>
              <option value="theme">{t('admin.community.kindTheme')}</option>
            </select>
          </div>
          <div>
            <label htmlFor="board-description" className="text-sm font-medium">{t('admin.community.boardDescription')}</label>
            <input id="board-description" value={boardForm.description} onChange={(event) => setBoardForm((current) => ({ ...current, description: event.target.value }))} maxLength={500} className="input mt-1" />
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" className="btn-primary !min-h-[38px] !py-2 text-sm">
              {boardForm.id ? <ShieldCheck size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
              {boardForm.id ? t('admin.save') : t('admin.community.createBoard')}
            </button>
            {boardForm.id && (
              <button type="button" onClick={() => setBoardForm(EMPTY_BOARD)} className="btn-ghost !min-h-[38px] !py-2 text-sm">{t('admin.cancel')}</button>
            )}
          </div>
        </form>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {boards.map((board) => (
            <article key={board._id} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-stone bg-white p-3 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="min-w-0">
                <p className="truncate font-semibold">c/{board.slug}</p>
                <p className="text-xs text-charcoal-800/80 dark:text-ivory/80">
                  {board.kind} · {board.postsCount} {t('community.profile.posts').toLowerCase()} {board.archived ? `· ${t('admin.community.archived')}` : ''}
                </p>
              </div>
              <div className="flex gap-1">
                <button type="button" onClick={() => setBoardForm({ id: board._id, name: board.name, kind: board.kind, description: board.description || '', archived: Boolean(board.archived) })} className="btn-ghost !min-h-[32px] !px-2 text-xs">{t('common.edit')}</button>
                <button type="button" onClick={() => toggleArchive(board)} className="btn-ghost !min-h-[32px] !px-2 text-xs" aria-label={board.archived ? t('admin.community.unarchive') : t('admin.community.archive')}>
                  <Archive size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <AdminConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.action === 'block_author' ? t('admin.community.blockConfirm') : t('admin.community.removeConfirm')}
        body={confirm?.action === 'block_author' ? t('admin.community.blockBody') : t('admin.community.removeBody')}
        busy={busy}
        onConfirm={() => moderate(confirm.item, confirm.action)}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
