import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Inbox, Mail, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { SkeletonGrid } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import CatalogueIntro from '../../components/common/CatalogueIntro';

export default function Inquiries() {
  const { t, i18n } = useTranslation();
  const [listings, setListings] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get('/businesses/mine').then(({ data }) => setListings(data.data)).catch(() => setError(true));
  }, []);

  const allInquiries = (listings || []).flatMap((business) => (business.inquiries || []).map((inquiry) => ({ ...inquiry, businessName: business.name }))).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div>
      <CatalogueIntro eyebrow={t('provider.eyebrow')} title={t('provider.inquiriesTitle')} subtitle={t('provider.inquiriesSubtitle')} />
      <main className="mt-8">
        {error && <ErrorState message={t('provider.inquiriesLoadError')} />}
        {!error && !listings && <SkeletonGrid count={3} />}
        {!error && listings && allInquiries.length === 0 && <EmptyState icon={Inbox} title={t('provider.emptyInquiriesTitle')} description={t('provider.emptyInquiriesBody')} />}
        {!error && allInquiries.length > 0 && (
          <div className="space-y-3">
            {allInquiries.map((inquiry, index) => (
              <article key={inquiry._id || `${inquiry.email}-${inquiry.createdAt}-${index}`} className="rounded-card border border-stone bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-ivory text-charcoal-700 dark:bg-white/10 dark:text-sage-200"><Mail size={17} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-semibold">{inquiry.name}</p><p className="mt-0.5 text-xs text-charcoal-800/80 dark:text-ivory/80">{t('provider.inquiryFor', { business: inquiry.businessName })}</p></div><time className="text-xs text-charcoal-800/80 dark:text-ivory/80" dateTime={inquiry.createdAt}>{inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString(i18n.resolvedLanguage || 'en', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</time></div><a href={`mailto:${inquiry.email}`} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-700 hover:underline dark:text-sage-200">{inquiry.email}<ArrowRight size={12} className="rtl:rotate-180" /></a><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-charcoal-800/80 dark:text-ivory/75">{inquiry.message}</p></div></div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
