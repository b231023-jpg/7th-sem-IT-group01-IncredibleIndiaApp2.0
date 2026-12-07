import ScrollTitle from '../components/common/ScrollTitle';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import CatalogueIntro from '../components/common/CatalogueIntro';

const TOPICS = ['general', 'partnership', 'listing', 'support'];

export default function Contact() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', topic: 'general', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm((current) => ({ ...current, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/feedback', form);
      setSubmitted(true);
      toast.success(t('contact.successToast'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('contact.errorToast'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <CatalogueIntro eyebrow={t('contact.eyebrow')} title={t('contact.title')} subtitle={t('contact.subtitle')} />
      <main className="page-shell py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="space-y-4">
            <div className="rounded-card border border-stone bg-white p-6 dark:border-white/10 dark:bg-white/[0.04]">
              <MessageSquare size={22} className="text-success-700 dark:text-success-300" aria-hidden="true" />
              <ScrollTitle as="h2" className="mt-4 font-display text-xl font-semibold">{t('contact.feedbackTitle')}</ScrollTitle>
              <p className="mt-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('contact.feedbackBody')}</p>
            </div>
            <div className="rounded-card border border-stone bg-white p-6 dark:border-white/10 dark:bg-white/[0.04]">
              <ScrollTitle as="h2" className="font-display text-xl font-semibold">{t('contact.bookingTitle')}</ScrollTitle>
              <p className="mt-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('contact.bookingBody')}</p>
              <Link to="/hotels" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal-700 hover:underline dark:text-sage-200">{t('contact.browseStays')}<ArrowRight size={14} className="rtl:rotate-180" /></Link>
            </div>
            <Link to="/safety" className="flex items-start gap-3 rounded-card border border-gold-400/30 bg-gold-50 p-5 text-sm dark:bg-gold-500/10">
              <ShieldCheck size={19} className="mt-0.5 shrink-0 text-charcoal-700 dark:text-gold-300" aria-hidden="true" />
              <span>{t('contact.emergencyNote')}</span>
            </Link>
          </aside>

          <section className="rounded-card border border-stone bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-8" aria-label={t('contact.formTitle')}>
            {submitted ? (
              <div className="flex min-h-80 flex-col items-center justify-center text-center">
                <CheckCircle2 size={42} className="text-success-700 dark:text-success-300" aria-hidden="true" />
                <ScrollTitle as="h2" className="mt-5 font-display text-2xl font-semibold">{t('contact.successTitle')}</ScrollTitle>
                <p className="mt-2 max-w-md text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('contact.successBody')}</p>
                <button type="button" onClick={() => { setSubmitted(false); setForm({ name: '', email: '', topic: 'general', message: '' }); }} className="btn-secondary mt-6">{t('contact.sendAnother')}</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <ScrollTitle as="h2" className="font-display text-2xl font-semibold">{t('contact.formTitle')}</ScrollTitle>
                  <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('contact.formSubtitle')}</p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium">{t('auth.name')}</label>
                    <input id="contact-name" name="name" required minLength={2} maxLength={80} value={form.name} onChange={handleChange} className="input" autoComplete="name" placeholder={t('auth.namePlaceholder')} />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium">{t('auth.email')}</label>
                    <input id="contact-email" name="email" type="email" required maxLength={254} value={form.email} onChange={handleChange} className="input" autoComplete="email" placeholder={t('auth.emailPlaceholder')} />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-topic" className="mb-1.5 block text-sm font-medium">{t('contact.topic')}</label>
                  <select id="contact-topic" name="topic" value={form.topic} onChange={handleChange} className="input">
                    {TOPICS.map((topic) => <option key={topic} value={topic}>{t(`contact.topics.${topic}`)}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium">{t('contact.message')}</label>
                  <textarea id="contact-message" name="message" required minLength={10} maxLength={3000} rows={6} value={form.message} onChange={handleChange} className="input resize-y" placeholder={t('contact.messagePlaceholder')} />
                  <p className="mt-1.5 text-end text-xs text-charcoal-800/80 dark:text-ivory/80">{form.message.length}/3000</p>
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto"><Send size={15} />{submitting ? t('contact.sending') : t('contact.send')}</button>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
