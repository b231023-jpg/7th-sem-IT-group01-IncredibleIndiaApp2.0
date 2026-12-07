import ScrollTitle from '../components/common/ScrollTitle';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Compass, Home } from 'lucide-react';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="bg-charcoal-950 text-ivory">
      <div className="page-shell flex min-h-[68vh] flex-col items-center justify-center py-20 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-control border border-gold-400/30 bg-white/5 text-gold-300"><Compass size={29} aria-hidden="true" /></span>
        <p className="eyebrow mt-8 !text-gold-300">404</p>
        <ScrollTitle as="h1" className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{t('notFound.title')}</ScrollTitle>
        <p className="mt-4 max-w-md text-sm leading-6 text-ivory/85">{t('notFound.body')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-accent"><Home size={15} />{t('notFound.home')}</Link>
          <Link to="/explore" className="btn-secondary !bg-white !text-charcoal-950"><ArrowLeft size={15} className="rtl:rotate-180" />{t('notFound.explore')}</Link>
        </div>
      </div>
    </div>
  );
}
