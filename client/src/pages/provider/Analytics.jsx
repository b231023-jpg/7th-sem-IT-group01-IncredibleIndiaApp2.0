import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Eye, MessageSquare, Star } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import CatalogueIntro from '../../components/common/CatalogueIntro';

export default function Analytics() {
  const { t } = useTranslation();
  const [listings, setListings] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get('/businesses/mine').then(({ data }) => setListings(data.data)).catch(() => setError(true));
  }, []);

  if (error) return <ErrorState message={t('provider.analyticsLoadError')} />;
  if (!listings) return <SkeletonGrid count={3} />;

  const totalViews = listings.reduce((sum, business) => sum + (business.analytics?.views || 0), 0);
  const totalInquiries = listings.reduce((sum, business) => sum + (business.analytics?.inquiriesCount || 0), 0);
  const avgRating = listings.length ? (listings.reduce((sum, business) => sum + (business.rating || 0), 0) / listings.length).toFixed(1) : '—';
  const chartData = listings.map((business) => ({ name: business.name.length > 14 ? `${business.name.slice(0, 14)}…` : business.name, views: business.analytics?.views || 0, inquiries: business.analytics?.inquiriesCount || 0 }));

  return (
    <div>
      <CatalogueIntro eyebrow={t('provider.eyebrow')} title={t('provider.analyticsTitle')} subtitle={t('provider.analyticsSubtitle')} />
      <main className="mt-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard icon={Eye} label={t('provider.totalViews')} value={totalViews} />
          <StatCard icon={MessageSquare} label={t('provider.totalInquiries')} value={totalInquiries} />
          <StatCard icon={Star} label={t('provider.averageRating')} value={avgRating} />
        </div>
        <section className="mt-6 rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04] sm:p-6" aria-label={t('provider.chartTitle')}>
          <h2 className="font-display text-xl font-semibold">{t('provider.chartTitle')}</h2>
          {chartData.length === 0 ? <p className="py-12 text-center text-sm text-navy-800/70 dark:text-porcelain/55">{t('provider.emptyChart')}</p> : (
            <div className="mt-5 h-72 w-full" role="img" aria-label={t('provider.chartTitle')}>
              <ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#dce5e8" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} allowDecimals={false} /><Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, borderColor: '#dce5e8' }} /><Bar dataKey="views" name={t('provider.viewsLabel')} fill="#b49a70" radius={[4, 4, 0, 0]} /><Bar dataKey="inquiries" name={t('provider.inquiriesLabel')} fill="#526d66" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-mist text-sage-700 dark:bg-white/10 dark:text-sage-200"><Icon size={18} /></span><div><p className="font-display text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-navy-800/70 dark:text-porcelain/50">{label}</p></div></div>
  );
}
