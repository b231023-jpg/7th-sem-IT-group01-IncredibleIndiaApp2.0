import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { CalendarCheck2, Download } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';
import AdminPagination from '../../components/admin/AdminPagination';

const STATUSES = ['pending', 'confirmed', 'requested', 'accepted', 'declined', 'completed', 'cancelled'];

export default function AdminBookings() {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(null);

  function paramsFor(extra = {}) {
    const params = new URLSearchParams({ page: String(page), limit: '10', ...extra });
    if (search.trim()) params.set('search', search.trim());
    if (status) params.set('status', status);
    if (type) params.set('type', type);
    return params;
  }

  async function load() {
    setError(false);
    setItems(null);
    try {
      const { data } = await api.get(`/admin/bookings?${paramsFor().toString()}`);
      setItems(data.data);
      setPagination(data.pagination);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [page, status, type]); // eslint-disable-line react-hooks/exhaustive-deps

  async function changeStatus(booking, nextStatus) {
    setBusy(booking._id);
    try {
      await api.patch(`/admin/bookings/${booking._id}/status`, { status: nextStatus });
      toast.success(t('admin.bookingsSaved'));
      setItems((current) => current.map((item) => (item._id === booking._id ? { ...item, status: nextStatus } : item)));
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.bookingsStatusError'));
    } finally {
      setBusy(null);
    }
  }

  async function exportCsv() {
    try {
      const response = await api.get(`/admin/bookings/export?${paramsFor({ page: undefined }).toString()}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'bookings.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t('admin.actionError'));
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    load();
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.bookingsTitle')} subtitle={t('admin.bookingsSubtitle')} />
      <main className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2" role="search">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('admin.bookingsSearch')}
              aria-label={t('admin.search')}
              className="input !w-60 !py-2 text-sm"
            />
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label={t('admin.status')} className="input !w-40 !py-2 text-sm">
              <option value="">{t('admin.bookingsStatusFilter')}</option>
              {STATUSES.map((value) => <option key={value} value={value}>{t(`bookings.status.${value}`, value)}</option>)}
            </select>
            <select value={type} onChange={(event) => { setType(event.target.value); setPage(1); }} aria-label={t('admin.filters')} className="input !w-40 !py-2 text-sm">
              <option value="">{t('admin.bookingsTypeFilter')}</option>
              <option value="package">{t('admin.bookingsTypePackage')}</option>
              <option value="guide">{t('admin.bookingsTypeGuide')}</option>
            </select>
            <button type="submit" className="btn-secondary !px-4 !py-2 text-xs">{t('admin.search')}</button>
          </form>
          <button type="button" onClick={exportCsv} className="btn-primary !px-4 !py-2.5 text-sm">
            <Download size={15} /> {t('admin.bookingsExport')}
          </button>
        </div>

        <div className="mt-6">
          {error && <ErrorState message={t('admin.loadError')} onRetry={load} />}
          {!error && !items && <SkeletonGrid count={4} />}
          {!error && items && items.length === 0 && (
            <EmptyState icon={CalendarCheck2} title={t('admin.bookingsEmpty')} description={t('admin.emptySearch')} />
          )}
          {!error && items && items.length > 0 && (
            <div className="overflow-x-auto rounded-card border border-black/[0.07] bg-white dark:border-white/10 dark:bg-white/[0.04]">
              <table className="w-full min-w-[52rem] text-start text-sm">
                <thead className="border-b border-black/[0.07] text-[10px] uppercase tracking-wider text-navy-800/70 dark:border-white/10 dark:text-porcelain/50">
                  <tr>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.bookingsItem')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.bookingsTraveller')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.bookingsDate')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.bookingsAmount')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((booking) => (
                    <tr key={booking._id} className="border-b border-black/[0.07] last:border-0 dark:border-white/10">
                      <td className="px-4 py-4">
                        <p className="font-medium">{booking.itemName}</p>
                        <p className="text-xs text-navy-800/70 dark:text-porcelain/55">
                          {t(`admin.bookingsType${booking.type === 'guide' ? 'Guide' : 'Package'}`)} · {booking.payment?.status || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-navy-800/70 dark:text-porcelain/70">
                        <p>{booking.user?.name || '—'}</p>
                        <p className="text-xs">{booking.user?.email || ''}</p>
                      </td>
                      <td className="px-4 py-4 text-navy-800/70 dark:text-porcelain/70">
                        {booking.travelDate ? new Date(booking.travelDate).toLocaleDateString(i18n.resolvedLanguage || 'en', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </td>
                      <td className="px-4 py-4">{`₹${Number(booking.amountINR || 0).toLocaleString('en-IN')}`}</td>
                      <td className="px-4 py-4">
                        <select
                          value={booking.status}
                          disabled={busy === booking._id}
                          onChange={(event) => changeStatus(booking, event.target.value)}
                          aria-label={`${t('admin.status')}: ${booking.itemName}`}
                          className="input !w-36 !py-1.5 text-xs"
                        >
                          {STATUSES.map((value) => <option key={value} value={value}>{t(`bookings.status.${value}`, value)}</option>)}
                        </select>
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
    </div>
  );
}
