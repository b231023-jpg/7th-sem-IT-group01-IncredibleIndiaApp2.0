import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Users, MapPin, Hotel, Sparkles, Building2, Briefcase } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import CatalogueIntro from '../../components/common/CatalogueIntro';

export default function AdminOverview() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);

  async function load() {
    setError(false);
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <ErrorState message={t('admin.statsLoadError')} onRetry={load} />;
  if (!stats) return <SkeletonGrid count={6} />;

  const growthData = stats.userGrowth.map((entry) => ({ month: t(`admin.months.${entry._id.month - 1}`), users: entry.count }));

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.overviewTitle')} subtitle={t('admin.overviewSubtitle')} />
      <main className="mt-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard icon={Users} label={t('admin.counts.users')} value={stats.counts.users} />
          <StatCard icon={MapPin} label={t('admin.counts.destinations')} value={stats.counts.destinations} />
          <StatCard icon={Hotel} label={t('admin.counts.hotels')} value={stats.counts.hotels} />
          <StatCard icon={Sparkles} label={t('admin.counts.experiences')} value={stats.counts.experiences} />
          <StatCard icon={Building2} label={t('admin.counts.businesses')} value={stats.counts.businesses} />
          <StatCard icon={Briefcase} label={t('admin.counts.trips')} value={stats.counts.trips} />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04] sm:p-6" aria-label={t('admin.growthTitle')}>
            <h2 className="font-display text-xl font-semibold">{t('admin.growthTitle')}</h2>
            {growthData.length === 0 ? <p className="py-16 text-center text-sm text-navy-800/55 dark:text-porcelain/55">{t('admin.noGrowthData')}</p> : <div className="mt-5 h-64 w-full" role="img" aria-label={t('admin.growthTitle')}><ResponsiveContainer width="100%" height="100%"><LineChart data={growthData}><CartesianGrid strokeDasharray="3 3" stroke="#dce5e8" /><XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} allowDecimals={false} /><Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, borderColor: '#dce5e8' }} /><Line type="monotone" dataKey="users" name={t('admin.counts.users')} stroke="#526d66" strokeWidth={2.5} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div>}
          </section>
          <section className="rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04] sm:p-6">
            <h2 className="font-display text-xl font-semibold">{t('admin.popularTitle')}</h2>
            <div className="mt-5 space-y-4">{stats.topDestinations.map((destination, index) => <div key={destination._id} className="flex items-center justify-between gap-4"><span className="flex min-w-0 items-center gap-3 text-sm"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-control bg-mist text-xs font-semibold text-sage-800 dark:bg-white/10 dark:text-sage-200">{index + 1}</span><span className="truncate font-medium">{destination.name}</span></span><div className="flex shrink-0 items-center gap-2"><div className="h-1.5 w-20 overflow-hidden bg-black/5 dark:bg-white/10"><div className="h-full bg-brass-500" style={{ width: `${destination.popularity}%` }} /></div><span className="w-7 text-end text-xs text-navy-800/50 dark:text-porcelain/50">{destination.popularity}</span></div></div>)}</div>
          </section>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return <div className="rounded-card border border-black/[0.07] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]"><span className="flex h-9 w-9 items-center justify-center rounded-control bg-navy-950 text-brass-300 dark:bg-white/10"><Icon size={16} /></span><p className="mt-4 font-display text-2xl font-semibold">{value}</p><p className="mt-1 text-[11px] leading-4 text-navy-800/50 dark:text-porcelain/50">{label}</p></div>;
}
