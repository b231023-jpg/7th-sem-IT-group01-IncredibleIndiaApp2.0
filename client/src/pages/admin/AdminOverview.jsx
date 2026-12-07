import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart,
  Bar,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Users, CalendarCheck2, IndianRupee, Star, MessageSquare } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import CatalogueIntro from '../../components/common/CatalogueIntro';

const CHART_STYLE = { borderRadius: 10, fontSize: 12, borderColor: '#e8e4da' };

function monthLabel(t, entry) {
  const month = Number(entry?._id?.month || entry?.month);
  return Number.isInteger(month) && month >= 1 && month <= 12 ? t(`admin.months.${month - 1}`) : '';
}

export default function AdminOverview() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);
  const [includeDemo, setIncludeDemo] = useState(false);

  async function load() {
    setError(false);
    try {
      const { data } = await api.get('/admin/stats', { params: includeDemo ? { includeDemo: 'true' } : {} });
      setStats(data.data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [includeDemo]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <ErrorState message={t('admin.loadError')} onRetry={load} />;
  if (!stats) return <SkeletonGrid count={6} />;

  const { kpis, userGrowth, bookingsPerMonth, topDestinations, sentiment, languages } = stats;

  const growthData = userGrowth.map((entry) => ({ month: monthLabel(t, entry), users: entry.count }));
  const bookingsData = bookingsPerMonth.map((entry) => ({
    month: monthLabel(t, entry),
    bookings: entry.count,
    revenue: entry.revenue,
  }));
  const sentimentData = [
    { name: t('admin.positive'), count: sentiment.find((entry) => entry._id === 'positive')?.count || 0 },
    { name: t('admin.neutral'), count: sentiment.find((entry) => entry._id === 'neutral')?.count || 0 },
    { name: t('admin.negative'), count: sentiment.find((entry) => entry._id === 'negative')?.count || 0 },
  ];
  const languageData = languages.map((entry) => ({ language: entry._id || '—', users: entry.count }));
  const hasBookings = bookingsData.some((entry) => entry.bookings > 0);
  const hasSentiment = sentimentData.some((entry) => entry.count > 0);
  const hasLanguages = languageData.length > 0;

  return (
    <div>
      <CatalogueIntro
        eyebrow={t('admin.eyebrow')}
        title={t('admin.overviewTitle')}
        subtitle={t('admin.overviewSubtitle')}
      />
      <main className="mt-8 space-y-6">
        <label className="flex w-fit items-center gap-2 rounded-control border border-stone bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-white/[0.04]">
          <input type="checkbox" checked={includeDemo} onChange={(event) => setIncludeDemo(event.target.checked)} className="h-4 w-4 accent-gold-500" />
          {t('admin.includeDemo')}
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard icon={Users} label={t('admin.kpisUsers')} value={kpis.users} />
          <StatCard icon={CalendarCheck2} label={t('admin.kpisBookings')} value={kpis.bookings} />
          <StatCard
            icon={IndianRupee}
            label={t('admin.kpisRevenue')}
            value={`₹${Number(kpis.testRevenueINR).toLocaleString('en-IN')}`}
            note={t('admin.revenueNote')}
          />
          <StatCard
            icon={Star}
            label={t('admin.kpisRating')}
            value={kpis.averageRating ?? '—'}
            note={kpis.averageRating === null ? t('admin.noRating') : `${kpis.ratedDestinations} ${t('admin.counts.destinations').toLowerCase()}`}
          />
          <StatCard icon={MessageSquare} label={t('admin.kpisFeedback')} value={kpis.openFeedback} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Section title={t('admin.bookingsChartTitle')}>
            {hasBookings ? (
              <div className="h-64 w-full" role="img" aria-label={t('admin.bookingsChartTitle')}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Bar
                      dataKey="bookings"
                      name={t('admin.kpisBookings')}
                      fill="#b49a70"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text={t('admin.emptyChart')} />}
          </Section>

          <Section title={t('admin.growthTitle')}>
            {growthData.length > 0 ? (
              <div className="h-64 w-full" role="img" aria-label={t('admin.growthTitle')}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={growthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Line
                      type="monotone"
                      dataKey="users"
                      name={t('admin.counts.users')}
                      stroke="#849184"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text={t('admin.noGrowthData')} />}
          </Section>

          <Section title={t('admin.sentimentChartTitle')}>
            {hasSentiment ? (
              <div className="h-64 w-full" role="img" aria-label={t('admin.sentimentChartTitle')}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sentimentData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
                    <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Bar dataKey="count" name={t('admin.navReviews')} fill="#849184" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text={t('admin.emptyChart')} />}
          </Section>

          <Section title={t('admin.languagesChartTitle')}>
            {hasLanguages ? (
              <div className="h-64 w-full" role="img" aria-label={t('admin.languagesChartTitle')}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={languageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8e4da" />
                    <XAxis dataKey="language" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip contentStyle={CHART_STYLE} />
                    <Bar dataKey="users" name={t('admin.counts.users')} fill="#99805b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <Empty text={t('admin.emptyChart')} />}
          </Section>

          <Section title={t('admin.topDestinationsChartTitle')} className="lg:col-span-2">
            {topDestinations.length === 0 ? (
              <Empty text={t('admin.emptyChart')} />
            ) : (
              <div className="space-y-3">
                {topDestinations.map((destination, index) => (
                  <div key={destination._id} className="flex items-center justify-between gap-4">
                    <span className="flex min-w-0 items-center gap-3 text-sm">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-control bg-ivory text-xs font-semibold text-charcoal-800 dark:bg-white/10 dark:text-sage-200">
                        {index + 1}
                      </span>
                      <span className="truncate font-medium">{destination.name}</span>
                      <span className="shrink-0 text-xs text-charcoal-800/80 dark:text-ivory/80">{destination.state}</span>
                    </span>
                    <span className="shrink-0 text-xs text-charcoal-800/80 dark:text-ivory/80">
                      {t('admin.savesCount', { count: destination.saves })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="rounded-card border border-stone bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <span className="flex h-9 w-9 items-center justify-center rounded-control bg-charcoal-950 text-gold-300 dark:bg-white/10">
        <Icon size={16} />
      </span>
      <p className="mt-4 font-display text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-[11px] leading-4 text-charcoal-800/80 dark:text-ivory/80">{label}</p>
      {note && <p className="mt-1 text-[10px] leading-4 text-charcoal-800/80 dark:text-ivory/80">{note}</p>}
    </div>
  );
}

function Section({ title, className = '', children }) {
  return (
    <section className={`rounded-card border border-stone bg-white p-5 dark:border-white/10 dark:bg-white/[0.04] sm:p-6 ${className}`}>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Empty({ text }) {
  return <p className="py-16 text-center text-sm text-charcoal-800/80 dark:text-ivory/80">{text}</p>;
}
