import { ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EXTERNAL_BOOKING_LINKS } from '../../utils/externalBookingLinks';

/**
 * A clearly-labelled exit point from YatraMitra. Every link opens in a new tab
 * with rel="noopener noreferrer" and the notice is visible before the links.
 */
export default function ExternalBookingLinks({ destinationName }) {
  const { t } = useTranslation();

  return (
    <section className="card p-6" aria-labelledby="external-booking-title">
      <h2 id="external-booking-title" className="font-display text-2xl font-semibold">
        {t('external.title')}
      </h2>
      <p className="mt-3 rounded-control border border-brass-500/30 bg-brass-50 p-3 text-xs leading-5 text-navy-900/75 dark:bg-brass-500/10 dark:text-porcelain/75">
        {t('external.leavingNotice', { destination: destinationName || t('external.thisDestination') })}
      </p>
      <p className="mt-3 text-xs leading-5 text-navy-900/65 dark:text-porcelain/55">
        {t('external.disclaimer')}
      </p>
      <ul className="mt-4 space-y-2">
        {EXTERNAL_BOOKING_LINKS.map((link) => (
          <li key={link.id}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-between gap-3 rounded-control border border-black/[0.07] p-3 transition-colors hover:border-brass-500/50 hover:bg-brass-50/60 dark:border-white/10 dark:hover:bg-white/5"
            >
              <span>
                <span className="block text-sm font-semibold">{t(link.labelKey)}</span>
                <span className="mt-0.5 block text-xs leading-5 text-navy-900/65 dark:text-porcelain/55">{t(link.bodyKey)}</span>
              </span>
              <ExternalLink size={15} className="mt-0.5 shrink-0 text-brass-700 dark:text-brass-300" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
