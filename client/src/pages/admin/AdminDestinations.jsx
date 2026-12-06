import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { MapPin, Plus, Pencil, Eye, EyeOff, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import CatalogueIntro from '../../components/common/CatalogueIntro';
import AdminPagination from '../../components/admin/AdminPagination';
import AdminConfirmDialog from '../../components/admin/AdminConfirmDialog';

const EMPTY_FORM = {
  name: '',
  state: '',
  description: '',
  shortDescription: '',
  avgCostPerDayINR: '',
  budgetLevel: 'moderate',
  published: true,
};

export default function AdminDestinations() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [published, setPublished] = useState('');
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
      if (published) params.set('published', published);
      const { data } = await api.get(`/admin/destinations?${params.toString()}`);
      setItems(data.data);
      setPagination(data.pagination);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [page, published]); // eslint-disable-line react-hooks/exhaustive-deps

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  }

  function openEdit(destination) {
    setEditingId(destination._id);
    setForm({
      name: destination.name,
      state: destination.state,
      description: destination.description,
      shortDescription: destination.shortDescription || '',
      avgCostPerDayINR: String(destination.avgCostPerDayINR ?? ''),
      budgetLevel: destination.budgetLevel || 'moderate',
      published: destination.published !== false,
    });
    setEditorOpen(true);
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, avgCostPerDayINR: Number(form.avgCostPerDayINR) || 0 };
      if (editingId) await api.put(`/admin/destinations/${editingId}`, payload);
      else await api.post('/admin/destinations', payload);
      toast.success(t('admin.destinationSaved'));
      setEditorOpen(false);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(destination) {
    try {
      await api.put(`/admin/destinations/${destination._id}/published`, {
        published: destination.published === false,
      });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.actionError'));
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setSaving(true);
    try {
      await api.delete(`/admin/destinations/${deleting._id}`);
      toast.success(t('admin.destinationDeleted'));
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('admin.destinationDeletedBlocked'));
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
      <CatalogueIntro
        eyebrow={t('admin.eyebrow')}
        title={t('admin.destinationsTitle')}
        subtitle={t('admin.destinationsSubtitle')}
      />
      <main className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <form onSubmit={submitSearch} className="flex flex-wrap items-center gap-2" role="search">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('admin.destinationSearch')}
              aria-label={t('admin.search')}
              className="input !w-60 !py-2 text-sm"
            />
            <select
              value={published}
              onChange={(event) => { setPublished(event.target.value); setPage(1); }}
              aria-label={t('admin.filters')}
              className="input !w-40 !py-2 text-sm"
            >
              <option value="">{t('admin.all')}</option>
              <option value="true">{t('admin.published')}</option>
              <option value="false">{t('admin.unpublished')}</option>
            </select>
            <button type="submit" className="btn-secondary !px-4 !py-2 text-xs">{t('admin.search')}</button>
          </form>
          <button type="button" onClick={openCreate} className="btn-primary !px-4 !py-2.5 text-sm">
            <Plus size={15} /> {t('admin.destinationNew')}
          </button>
        </div>

        <div className="mt-6">
          {error && <ErrorState message={t('admin.loadError')} onRetry={load} />}
          {!error && !items && <SkeletonGrid count={4} />}
          {!error && items && items.length === 0 && (
            <EmptyState icon={MapPin} title={t('admin.destinationEmpty')} description={t('admin.emptySearch')} />
          )}
          {!error && items && items.length > 0 && (
            <div className="overflow-x-auto rounded-card border border-black/[0.07] bg-white dark:border-white/10 dark:bg-white/[0.04]">
              <table className="w-full min-w-[44rem] text-start text-sm">
                <thead className="border-b border-black/[0.07] text-[10px] uppercase tracking-wider text-navy-800/70 dark:border-white/10 dark:text-porcelain/50">
                  <tr>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.destinationName')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.destinationState')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.destinationCost')}</th>
                    <th scope="col" className="px-4 py-4 font-semibold">{t('admin.status')}</th>
                    <th scope="col" className="px-4 py-4 text-end font-semibold">{t('admin.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((destination) => (
                    <tr key={destination._id} className="border-b border-black/[0.07] last:border-0 dark:border-white/10">
                      <td className="px-4 py-4">
                        <p className="font-medium">{destination.name}</p>
                        <p className="text-xs text-navy-800/70 dark:text-porcelain/55">/{destination.slug}</p>
                      </td>
                      <td className="px-4 py-4 text-navy-800/70 dark:text-porcelain/70">{destination.state}</td>
                      <td className="px-4 py-4 text-navy-800/70 dark:text-porcelain/70">
                        ₹{Number(destination.avgCostPerDayINR || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`rounded-control px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${destination.published === false ? 'bg-mist text-navy-800 dark:bg-white/10 dark:text-porcelain' : 'bg-sage-100 text-sage-800 dark:bg-sage-500/15 dark:text-sage-200'}`}>
                          {destination.published === false ? t('admin.unpublished') : t('admin.published')}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => togglePublished(destination)} className="btn-ghost !p-2" aria-label={destination.published === false ? t('admin.published') : t('admin.unpublished')}>
                            {destination.published === false ? <Eye size={15} /> : <EyeOff size={15} />}
                          </button>
                          <button type="button" onClick={() => openEdit(destination)} className="btn-ghost !p-2" aria-label={t('admin.edit')}>
                            <Pencil size={15} />
                          </button>
                          <button type="button" onClick={() => setDeleting(destination)} className="btn-ghost !p-2 text-danger-700" aria-label={t('admin.delete')}>
                            <Trash2 size={15} />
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

      <EditorDialog
        open={editorOpen}
        title={editingId ? t('admin.destinationEdit') : t('admin.destinationNew')}
        form={form}
        setForm={setForm}
        saving={saving}
        onSubmit={submit}
        onClose={() => setEditorOpen(false)}
      />

      <AdminConfirmDialog
        open={Boolean(deleting)}
        title={t('admin.confirmDelete', { name: deleting?.name || '' })}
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
      className="w-[min(94vw,34rem)] rounded-card border border-black/10 bg-white p-6 backdrop:bg-navy-950/50 dark:border-white/10 dark:bg-navy-900"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <Field label={t('admin.destinationName')}>
          <input required minLength={2} value={form.name} onChange={update('name')} className="input !py-2 text-sm" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('admin.destinationState')}>
            <input required minLength={2} value={form.state} onChange={update('state')} className="input !py-2 text-sm" />
          </Field>
          <Field label={t('admin.destinationCost')}>
            <input type="number" min="0" value={form.avgCostPerDayINR} onChange={update('avgCostPerDayINR')} className="input !py-2 text-sm" />
          </Field>
        </div>
        <Field label={t('admin.destinationShort')}>
          <input maxLength={300} value={form.shortDescription} onChange={update('shortDescription')} className="input !py-2 text-sm" />
        </Field>
        <Field label={t('admin.destinationDescription')}>
          <textarea required minLength={20} rows={4} value={form.description} onChange={update('description')} className="input !py-2 text-sm" />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.published} onChange={update('published')} />
            {t('admin.published')}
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

function Field({ label, children }) {
  return (
    <label className="block text-xs font-medium text-navy-800/70 dark:text-porcelain/60">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}
