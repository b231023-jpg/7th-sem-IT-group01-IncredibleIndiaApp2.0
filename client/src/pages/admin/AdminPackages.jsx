import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Package as PackageIcon, Plus, Pencil, Eye, EyeOff, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';
import AdminPagination from '../../components/admin/AdminPagination';
import AdminConfirmDialog from '../../components/admin/AdminConfirmDialog';

const EMPTY_FORM = {
  title: '',
  description: '',
  durationDays: 3,
  priceINR: '',
  active: true,
};

export default function AdminPackages() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [active, setActive] = useState('');
  const [error, setError] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  async function load() {
    setError(false);
    setItems(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (active) params.set('active', active);
      const { data } = await api.get(`/admin/packages?${params.toString()}`);
      setItems(data.data);
      setPagination(data.pagination);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [page, active]); // eslint-disable-line react-hooks/exhaustive-deps

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  }

  function openEdit(pkg) {
    setEditingId(pkg._id);
    setForm({
      title: pkg.title,
      description: pkg.description,
      durationDays: pkg.durationDays,
      priceINR: String(pkg.priceINR ?? ''),
      active: pkg.active !== false,
    });
    setEditorOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        durationDays: Number(form.durationDays) || 1,
        priceINR: Number(form.priceINR) || 0,
        destinations: editingId ? undefined : [],
      };
      if (editingId) await api.put(`/admin/packages/${editingId}`, payload);
      else await api.post('/admin/packages', payload);
      toast.success(t('admin.packageSaved'));
      setEditorOpen(false);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(pkg) {
    try {
      await api.put(`/admin/packages/${pkg._id}/active`, { active: pkg.active === false });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setSaving(true);
    try {
      await api.delete(`/admin/packages/${deleting._id}`);
      toast.success(t('admin.packageDeleted'));
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.packageDeletedBlocked'));
    } finally {
      setSaving(false);
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    load();
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('admin.eyebrow')} title={t('admin.packagesTitle')} subtitle={t('admin.packagesSubtitle')} />
      <main className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2" role="search">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('admin.packageSearch')}
              aria-label={t('admin.search')}
              className="input !w-60 !py-2 text-sm"
            />
            <select
              value={active}
              onChange={(event) => { setActive(event.target.value); setPage(1); }}
              aria-label={t('admin.filters')}
              className="input !w-40 !py-2 text-sm"
            >
              <option value="">{t('admin.all')}</option>
              <option value="true">{t('admin.active')}</option>
              <option value="false">{t('admin.inactive')}</option>
            </select>
            <button type="submit" className="btn-secondary !px-4 !py-2 text-xs">{t('admin.search')}</button>
          </form>
          <button type="button" onClick={openCreate} className="btn-primary !px-4 !py-2.5 text-sm">
            <Plus size={15} /> {t('admin.packageNew')}
          </button>
        </div>

        <div className="mt-6">
          {error && <ErrorState message={t('admin.loadError')} onRetry={load} />}
          {!error && !items && <SkeletonGrid count={4} />}
          {!error && items && items.length === 0 && (
            <EmptyState icon={PackageIcon} title={t('admin.packageEmpty')} description={t('admin.emptySearch')} />
          )}
          {!error && items && items.length > 0 && (
            <div className="space-y-3">
              {items.map((pkg) => (
                <article key={pkg._id} className="flex flex-wrap items-start justify-between gap-4 rounded-card border border-stone bg-white p-4 dark:border-white/10 dark:bg-white/[0.04] sm:p-5">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold">{pkg.title}</h2>
                    <p className="mt-1 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">
                      {pkg.durationDays} {t('admin.packageDuration')} · ₹{Number(pkg.priceINR).toLocaleString('en-IN')} · {pkg.destinations?.map((destination) => destination.name).join(', ') || '—'}
                    </p>
                    <span className={`mt-2 inline-flex rounded-control px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${pkg.active === false ? 'bg-ivory text-charcoal-800 dark:bg-white/10 dark:text-ivory' : 'bg-success-100 text-success-800 dark:bg-success-500/15 dark:text-success-200'}`}>
                      {pkg.active === false ? t('admin.inactive') : t('admin.active')}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => toggleActive(pkg)} className="btn-ghost !p-2" aria-label={pkg.active === false ? t('admin.active') : t('admin.inactive')}>
                      {pkg.active === false ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button type="button" onClick={() => openEdit(pkg)} className="btn-ghost !p-2" aria-label={t('admin.edit')}>
                      <Pencil size={15} />
                    </button>
                    <button type="button" onClick={() => setDeleting(pkg)} className="btn-ghost !p-2 text-danger-700" aria-label={t('admin.delete')}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <AdminPagination pagination={pagination} onPage={setPage} />
        </div>
      </main>

      <EditorDialog
        open={editorOpen}
        title={editingId ? t('admin.packageEdit') : t('admin.packageNew')}
        form={form}
        setForm={setForm}
        saving={saving}
        onSubmit={submit}
        onClose={() => setEditorOpen(false)}
      />

      <AdminConfirmDialog
        open={Boolean(deleting)}
        title={t('admin.confirmDelete', { name: deleting?.title || '' })}
        body={t('admin.deleteBody')}
        busy={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

function EditorDialog({ open, title, form, setForm, saving, onSubmit, onClose }) {
  const { t } = useTranslation();
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm({ ...form, [field]: value });
  };

  return (
    <dialog
      ref={ref}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="w-[min(94vw,34rem)] rounded-card border border-stone bg-white p-6 backdrop:bg-charcoal-950/50 dark:border-white/10 dark:bg-charcoal-900"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <label className="block text-xs font-medium text-charcoal-800/80 dark:text-ivory/80">
          <span className="mb-1 block">{t('admin.packageTitle')}</span>
          <input required minLength={3} value={form.title} onChange={update('title')} className="input !py-2 text-sm" />
        </label>
        <label className="block text-xs font-medium text-charcoal-800/80 dark:text-ivory/80">
          <span className="mb-1 block">{t('admin.packageDescription')}</span>
          <textarea required minLength={20} rows={4} value={form.description} onChange={update('description')} className="input !py-2 text-sm" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs font-medium text-charcoal-800/80 dark:text-ivory/80">
            <span className="mb-1 block">{t('admin.packageDuration')}</span>
            <input type="number" min="1" max="60" value={form.durationDays} onChange={update('durationDays')} className="input !py-2 text-sm" />
          </label>
          <label className="block text-xs font-medium text-charcoal-800/80 dark:text-ivory/80">
            <span className="mb-1 block">{t('admin.packagePrice')}</span>
            <input type="number" min="1" required value={form.priceINR} onChange={update('priceINR')} className="input !py-2 text-sm" />
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.active} onChange={update('active')} />
            {t('admin.active')}
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn-ghost !px-4 !py-2 text-sm">{t('admin.cancel')}</button>
            <button type="submit" disabled={saving} className="btn-primary !px-4 !py-2 text-sm disabled:opacity-50">
              {saving ? t('admin.saving') : t('admin.save')}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
