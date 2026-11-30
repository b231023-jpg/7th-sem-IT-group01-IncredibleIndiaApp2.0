import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { PlusCircle, ArrowLeft, Info } from 'lucide-react';
import api from '../../services/api';
import { BUSINESS_TYPES } from '../../utils/constants';
import CatalogueIntro from '../../components/common/CatalogueIntro';

export default function AddListing() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [form, setForm] = useState({ name: '', type: 'guide', destination: '', description: '', phone: '', email: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/destinations', { params: { limit: 50 } }).then(({ data }) => setDestinations(data.data)).catch(() => {});
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.destination) {
      toast.error(t('provider.chooseDestinationError'));
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/businesses', {
        name: form.name,
        type: form.type,
        destination: form.destination,
        destinationName: destinations.find((destination) => destination._id === form.destination)?.name,
        description: form.description,
        contact: { phone: form.phone, email: form.email },
      });
      toast.success(t('provider.createdToast'));
      navigate('/provider');
    } catch (err) {
      toast.error(err.response?.data?.message || t('provider.createError'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('provider.eyebrow')} title={t('provider.addTitle')} subtitle={t('provider.formSubtitle')} />
      <main className="mt-8 max-w-3xl">
        <Link to="/provider" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sage-700 hover:underline dark:text-sage-200"><ArrowLeft size={15} className="rtl:rotate-180" /> {t('provider.navListings')}</Link>
        <div className="mb-6 flex items-start gap-3 rounded-card border border-brass-400/30 bg-brass-50 p-4 text-sm leading-6 dark:bg-brass-500/10"><Info size={18} className="mt-0.5 shrink-0 text-brass-700 dark:text-brass-300" /><p>{t('provider.reviewNote')}</p></div>
        <form onSubmit={handleSubmit} className="space-y-5 rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04] sm:p-7">
          <div><label htmlFor="listing-name" className="mb-1.5 block text-sm font-medium">{t('provider.businessName')}</label><input id="listing-name" required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="input" placeholder={t('provider.businessNamePlaceholder')} /></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="listing-type" className="mb-1.5 block text-sm font-medium">{t('provider.type')}</label><select id="listing-type" value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))} className="input">{BUSINESS_TYPES.map((type) => <option key={type.value} value={type.value}>{t(`businessTypes.${type.value}`)}</option>)}</select></div>
            <div><label htmlFor="listing-destination" className="mb-1.5 block text-sm font-medium">{t('catalogue.destination')}</label><select id="listing-destination" required value={form.destination} onChange={(event) => setForm((current) => ({ ...current, destination: event.target.value }))} className="input"><option value="">{t('provider.selectDestination')}</option>{destinations.map((destination) => <option key={destination._id} value={destination._id}>{destination.name}</option>)}</select></div>
          </div>
          <div><label htmlFor="listing-description" className="mb-1.5 block text-sm font-medium">{t('provider.description')}</label><textarea id="listing-description" required rows={5} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="input resize-y" placeholder={t('provider.descriptionPlaceholder')} /></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="listing-phone" className="mb-1.5 block text-sm font-medium">{t('provider.phone')}</label><input id="listing-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} className="input" /></div>
            <div><label htmlFor="listing-email" className="mb-1.5 block text-sm font-medium">{t('auth.email')}</label><input id="listing-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="input" /></div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto"><PlusCircle size={15} /> {submitting ? t('provider.submitting') : t('provider.submitListing')}</button>
        </form>
      </main>
    </div>
  );
}
