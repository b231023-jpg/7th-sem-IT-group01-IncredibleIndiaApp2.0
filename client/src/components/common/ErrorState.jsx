import { useTranslation } from 'react-i18next';
import { AlertTriangle, RotateCw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-red-500/20 bg-red-500/5 px-6 py-16 text-center" role="alert">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-control bg-red-500/10 text-red-600 dark:text-red-300"><AlertTriangle size={25} /></div>
      <h3 className="font-display text-xl font-semibold">{t('common.errorTitle')}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-navy-800/60 dark:text-porcelain/60">{message || t('common.errorDefault')}</p>
      {onRetry && <button type="button" onClick={onRetry} className="btn-secondary mt-6"><RotateCw size={16} /> {t('common.retry')}</button>}
    </div>
  );
}
