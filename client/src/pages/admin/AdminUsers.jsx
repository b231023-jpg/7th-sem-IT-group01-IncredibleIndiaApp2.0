import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';

const ROLE_STYLE = {
  admin: 'bg-navy-950 text-white dark:bg-porcelain dark:text-navy-950',
  provider: 'bg-sage-100 text-sage-800 dark:bg-sage-500/15 dark:text-sage-200',
  traveler: 'bg-mist text-navy-800 dark:bg-white/10 dark:text-porcelain',
};

export default function AdminUsers() {
  const { t, i18n } = useTranslation();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get('/admin/users').then(({ data }) => setUsers(data.data)).catch(() => setError(true));
  }, []);

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.usersTitle')} subtitle={t('admin.usersSubtitle')} />
      <main className="mt-8">
        {error && <ErrorState message={t('admin.usersLoadError')} />}
        {!error && !users && <SkeletonGrid count={4} />}
        {!error && users && users.length === 0 && <EmptyState icon={Users} title={t('admin.emptyUsersTitle')} />}
        {!error && users && users.length > 0 && (
          <div className="overflow-x-auto rounded-card border border-black/[0.07] bg-white dark:border-white/10 dark:bg-white/[0.04]">
            <table className="w-full min-w-[38rem] text-start text-sm">
              <caption className="sr-only">{t('admin.usersTitle')}</caption>
              <thead className="border-b border-black/[0.07] text-[10px] uppercase tracking-wider text-navy-800/45 dark:border-white/10 dark:text-porcelain/45"><tr><th scope="col" className="px-5 py-4 font-semibold">{t('admin.name')}</th><th scope="col" className="px-5 py-4 font-semibold">{t('auth.email')}</th><th scope="col" className="px-5 py-4 font-semibold">{t('admin.role')}</th><th scope="col" className="px-5 py-4 font-semibold">{t('admin.joined')}</th></tr></thead>
              <tbody>{users.map((user) => <tr key={user._id} className="border-b border-black/[0.07] last:border-0 dark:border-white/10"><td className="px-5 py-4 font-medium">{user.name}</td><td className="px-5 py-4 text-navy-800/70 dark:text-porcelain/70">{user.email}</td><td className="px-5 py-4"><span className={`rounded-control px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${ROLE_STYLE[user.role] || ROLE_STYLE.traveler}`}>{t(`admin.roles.${user.role}`)}</span></td><td className="px-5 py-4 text-navy-800/50 dark:text-porcelain/50">{new Date(user.createdAt).toLocaleDateString(i18n.resolvedLanguage || 'en', { day: 'numeric', month: 'short', year: 'numeric' })}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
