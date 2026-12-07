import ScrollTitle from '../components/common/ScrollTitle';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';

export default function ForgotPassword() {
  const { t } = useTranslation();

  return (
    <div>
      <div className="flex h-12 w-12 items-center justify-center rounded-control bg-ivory text-charcoal-700 dark:bg-white/10 dark:text-sage-200"><Mail size={21} aria-hidden="true" /></div>
      <ScrollTitle as="h1" className="mt-5 font-display text-3xl font-semibold">{t('auth.forgotTitle')}</ScrollTitle>
      <p className="mt-3 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('auth.forgotUnavailable')}</p>
      <div className="mt-7 rounded-control border border-stone bg-white p-4 text-sm leading-6 dark:border-white/10 dark:bg-white/5">
        {t('auth.forgotGuidance')}
      </div>
      <Link to="/contact" className="btn-primary mt-6 w-full">{t('auth.contactSupport')}<ArrowRight size={16} className="rtl:rotate-180" /></Link>
      <Link to="/login" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-charcoal-700 hover:underline dark:text-sage-200"><ArrowLeft size={14} className="rtl:rotate-180" />{t('auth.backToLogin')}</Link>
    </div>
  );
}
