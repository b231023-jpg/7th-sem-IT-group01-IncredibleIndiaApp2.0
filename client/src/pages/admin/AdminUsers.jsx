import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Users, Search, Ban, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';
import AdminPagination from '../../components/admin/AdminPagination';
import AdminConfirmDialog from '../../components/admin/AdminConfirmDialog';

const ROLE_STYLE = {
  admin: 'bg-navy-950 text-white dark:bg-porcelain dark:text-navy-950',
  provider: 'bg-sage-100 text-sage-800 dark:bg-sage-500/15 dark:text-sage-200',
  traveler: 'bg-mist text-navy-800 dark:bg-white/10 dark:text-porcelain',
};

export default function AdminUsers() {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState(false);
  const [blocking, setBlocking] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setError(false);
    setItems(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (role) params.set('role', role);
      const { data } = await api.get(`/admin/users?${params.toString()}`);
      setItems(data.data);
      setPagination(data.pagination);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [page, role]); // eslint-disable-line react-hooks/exhaustive-deps

  async function changeRole(user, nextRole) {
    try {
      await api.put(`/admin/users/${user._id}/role`, { role: nextRole });
      setItems((current) => current.map((item) => (item._id === user._id ? { ...item, role: nextRole } : item)));
      toast.success(t('admin.usersRoleUpdated'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    }
  }

  async function confirmBlock() {
    if (!blocking) return;
    setBusy(true);
    try {
      const next = !blocking.blocked;
      await api.put(`/admin/users/${blocking._id}/blocked`, { blocked: next });
      setItems((current) => current.map((item) => (item._id === blocking._id ? { ...item, blocked: next } : item)));
      setBlocking(null);
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    } finally {
      setBusy(false);
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    load();
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.usersTitle')} subtitle={t('admin.usersSubtitle')} />
      <main className="mt-8">
        <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2" role="search">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('admin.usersSearch')}
            aria-label={t('admin.search')}
            className="input !w-64 !py-2 text-sm"
          />
          <select value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }} aria-label={t('admin.role')} className="input !w-40 !py-2 text-sm">
            <option value="">{t('admin.all')}</option>
            <option value="traveler">{t('admin.roles.traveler')}</option>
            <option value="provider">{t('admin.roles.provider')}</option>
            <option value="admin">{t('admin.roles.admin')}</option>
          </select>
          <button type="submit" className="btn-secondary !px-4 !py-2 text-xs">
            <Search size={13} /> {t('admin.search')}
          </button>
        </form>

        <div className="mt-6">
          {error && <ErrorState message={t('admin.loadError')} onRetry={load} />}
          {!error && !items && <SkeletonGrid count={4} />}
          {!error && items && items.length === 0 && (
            <EmptyState icon={Users} title={t('admin.emptyUsersTitle')} description={t('admin.emptySearch')} />
          )}
          {!error && items && items.length > 0 && (
            <div className="overflow-x-auto rounded-card border border-black/[0.07] bg-white dark:border-white/10 dark:bg-white/[0.04]">
              <table className="w-full min-w-[44rem] text-start text-sm">
                <caption className="sr-only">{t('admin.usersTitle')}</caption>
                <thead className="border-b border-black/[0.07] text-[10px] uppercase tracking-wider text-navy-800/70 dark:border-white/10 dark:text-porcelain/50">
                  <tr>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.name')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('auth.email')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.usersChangeRole')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.joined')}</th>
                    <th scope="col" className="px-4 py-4 text-end font-semibold">{t('admin.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((user) => (
                    <tr key={user._id} className="border-b border-black/[0.07] last:border-0 dark:border-white/10">
                      <td className="px-4 py-4">
                        <p className="flex items-center gap-2 font-medium">
                          {user.name}
                          {user.blocked && <span className="rounded-control bg-danger-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-danger-700 dark:bg-danger-500/15 dark:text-danger-300">{t('admin.usersBlocked')}</span>}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-navy-800/70 dark:text-porcelain/70">{user.email}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <select
                            value={user.role}
                            onChange={(event) => changeRole(user, event.target.value)}
                            aria-label={`${t('admin.usersChangeRole')}: ${user.name}`}
                            className="input !w-32 !py-1.5 text-xs"
                          >
                            <option value="traveler">{t('admin.roles.traveler')}</option>
                            <option value="provider">{t('admin.roles.provider')}</option>
                            <option value="admin">{t('admin.roles.admin')}</option>
                          </select>
                          <span className={`rounded-control px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${ROLE_STYLE[user.role] || ROLE_STYLE.traveler}`}>
                            {t(`admin.roles.${user.role}`)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-navy-800/70 dark:text-porcelain/50">
                        {new Date(user.createdAt).toLocaleDateString(i18n.resolvedLanguage || 'en', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => (user.blocked ? setBlocking(user) : setBlocking(user))}
                            className="btn-ghost !px-3 !py-2 text-xs"
                          >
                            {user.blocked ? <ShieldCheck size={14} /> : <Ban size={14} />}
                            {user.blocked ? t('admin.usersUnblock') : t('admin.usersBlock')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <AdminPagination pagination={pagination} onPage={setPage} />
        </div>
      </main>

      <AdminConfirmDialog
        open={Boolean(blocking)}
        title={blocking?.blocked
          ? t('admin.usersUnblock')
          : t('admin.usersBlockConfirm', { name: blocking?.name || '' })}
        body={blocking?.blocked ? '' : t('admin.usersBlockedNotice')}
        confirmLabel={blocking?.blocked ? t('admin.usersUnblock') : t('admin.usersBlock')}
        busy={busy}
        onConfirm={confirmBlock}
        onCancel={() => setBlocking(null)}
      />
    </div>
  );
}
