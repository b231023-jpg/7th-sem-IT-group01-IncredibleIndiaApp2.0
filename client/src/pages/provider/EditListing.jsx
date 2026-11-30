import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Save, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { BUSINESS_TYPES } from '../../utils/constants';
import { SkeletonLine } from '../../components/common/Skeleton';
import ErrorState from '../../components/common/ErrorState';
import CatalogueIntro from '../../components/common/CatalogueIntro';

export default function EditListing() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoadError(false);
    setForm(null);
    try {
      // The owner-only collection avoids inflating public view analytics.
      const [{ data: destinationData }, { data: mineData }] = await Promise.all([
        api.get('/destinations', { params: { limit: 50 } }),
        api.get('/businesses/mine'),
      ]);
      setDestinations(destinationData.data);
      const business = mineData.data.find((item) => item._id === id);
      if (!business) throw new Error('Listing not found in your account');
      setForm({
        name: business.name,
        type: business.type,
        destination: business.destination?._id || business.destination,
        description: business.description || '',
        phone: business.contact?.phone || '',
        email: business.contact?.email || '',
      });
    } catch {
      setLoadError(true);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.destination) {
      toast.error(t('provider.chooseDestinationError'));
      return;
    }
    setSubmitting(true);
    try {
      await api.put(`/businesses/${id}`, {
        name: form.name,
        type: form.type,
        destination: form.destination,
        destinationName: destinations.find((destination) => destination._id === form.destination)?.name,
        description: form.description,
        contact: { phone: form.phone, email: form.email },
      });
      toast.success(t('provider.updatedToast'));
      navigate('/provider');
    } catch (err) {
      toast.error(err.response?.data?.message || t('provider.updateError'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('provider.eyebrow')} title={t('provider.editTitle')} subtitle={t('provider.editSubtitle')} />
      <main className="mt-8 max-w-3xl">
        <Link to="/provider" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sage-700 hover:underline dark:text-sage-200"><ArrowLeft size={15} className="rtl:rotate-180" /> {t('provider.navListings')}</Link>
        {loadError && <ErrorState message={t('provider.editLoadError')} onRetry={load} />}
        {!loadError && !form && <div className="space-y-4" role="status" aria-label={t('common.loading')}><SkeletonLine className="h-10 w-1/3" /><SkeletonLine className="h-72" /></div>}
        {!loadError && form && (
          <form onSubmit={handleSubmit} className="space-y-5 rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04] sm:p-7">
            <div><label htmlFor="edit-listing-name" className="mb-1.5 block text-sm font-medium">{t('provider.businessName')}</label><input id="edit-listing-name" required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="input" /></div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><label htmlFor="edit-listing-type" className="mb-1.5 block text-sm font-medium">{t('provider.type')}</label><select id="edit-listing-type" value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))} className="input">{BUSINESS_TYPES.map((type) => <option key={type.value} value={type.value}>{t(`businessTypes.${type.value}`)}</option>)}</select></div>
              <div><label htmlFor="edit-listing-destination" className="mb-1.5 block text-sm font-medium">{t('catalogue.destination')}</label><select id="edit-listing-destination" required value={form.destination} onChange={(event) => setForm((current) => ({ ...current, destination: event.target.value }))} className="input"><option value="">{t('provider.selectDestination')}</option>{destinations.map((destination) => <option key={destination._id} value={destination._id}>{destination.name}</option>)}</select></div>
            </div>
            <div><label htmlFor="edit-listing-description" className="mb-1.5 block text-sm font-medium">{t('provider.description')}</label><textarea id="edit-listing-description" required rows={5} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="input resize-y" /></div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div><label htmlFor="edit-listing-phone" className="mb-1.5 block text-sm font-medium">{t('provider.phone')}</label><input id="edit-listing-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} className="input" /></div>
              <div><label htmlFor="edit-listing-email" className="mb-1.5 block text-sm font-medium">{t('auth.email')}</label><input id="edit-listing-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="input" /></div>
            </div>
            <div className="flex flex-wrap gap-2"><button type="submit" disabled={submitting} className="btn-primary"><Save size={15} /> {submitting ? t('profile.saving') : t('profile.saveChanges')}</button><button type="button" onClick={() => navigate('/provider')} className="btn-ghost">{t('common.cancel')}</button></div>
          </form>
        )}
      </main>
    </div>
  );
}
