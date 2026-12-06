import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import useReadAloud from '../../hooks/useReadAloud';

export default function ReadAloud({ text, language, className = '' }) {
  const { t, i18n } = useTranslation();
  const { supported, status, speak, pause, resume, stop } = useReadAloud(text, language || i18n.resolvedLanguage);

  if (!supported) {
    return <p className={`text-xs leading-5 text-navy-800/70 dark:text-porcelain/60 ${className}`}>{t('speech.unsupported')}</p>;
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-live="polite">
      {status === 'idle' && (
        <button type="button" onClick={speak} className="btn-ghost !min-h-[44px] !px-3 !py-2 text-xs">
          <Volume2 size={16} aria-hidden="true" /> {t('speech.listen')}
        </button>
      )}
      {status === 'speaking' && (
        <button type="button" onClick={pause} className="btn-secondary !min-h-[44px] !px-3 !py-2 text-xs">
          <Pause size={15} aria-hidden="true" /> {t('speech.pause')}
        </button>
      )}
      {status === 'paused' && (
        <button type="button" onClick={resume} className="btn-secondary !min-h-[44px] !px-3 !py-2 text-xs">
          <Play size={15} aria-hidden="true" /> {t('speech.resume')}
        </button>
      )}
      {(status === 'speaking' || status === 'paused') && (
        <button type="button" onClick={stop} className="btn-ghost !min-h-[44px] !px-3 !py-2 text-xs">
          <Square size={14} aria-hidden="true" /> {t('speech.stop')}
        </button>
      )}
      {status === 'error' && (
        <button type="button" onClick={speak} className="btn-ghost !min-h-[44px] !px-3 !py-2 text-xs text-danger-700 dark:text-danger-300">
          {t('speech.retry')}
        </button>
      )}
      <span className="w-full text-xs leading-5 text-navy-800/70 dark:text-porcelain/55 sm:w-auto">
        {status === 'error' ? t('speech.error') : t('speech.deviceVoiceNotice')}
      </span>
    </div>
  );
}
