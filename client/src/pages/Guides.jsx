import { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Users2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import BusinessCard from '../components/cards/BusinessCard';
import BookingDialog from '../components/booking/BookingDialog';
import CatalogueIntro from '../components/common/CatalogueIntro';
import { SkeletonGrid } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';

export default function Guides() {
  const { t } = useTranslation();
  const [guides, setGuides] = useState(null);
  const [error, setError] = useState(false);
  const [bookingGuide, setBookingGuide] = useState(null);

  const load = useCallback(async () => {
    setError(false);
    setGuides(null);
    try {
      const { data } = await api.get('/businesses', { params: { type: 'guide' } });
      setGuides(data.data);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-[70vh]">
      <CatalogueIntro eyebrow={t('nav.explore')} title={t('catalogue.guidesTitle')} subtitle={t('catalogue.guidesSubtitle')} />
      <main className="page-shell py-10 sm:py-14">
        <section aria-live="polite">
          {error && <ErrorState message={t('catalogue.guidesLoadError')} onRetry={load} />}
          {!error && !guides && <SkeletonGrid count={6} />}
          {!error && guides && guides.length === 0 && <EmptyState icon={Users2} title={t('catalogue.noGuidesTitle')} description={t('catalogue.noGuidesDescription')} />}
          {!error && guides && guides.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide, index) => (
                <BusinessCard
                  key={guide._id}
                  business={guide}
                  index={index}
                  action={(
                    <button type="button" onClick={() => setBookingGuide(guide)} className="btn-secondary w-full !py-2 text-sm">
                      <CalendarPlus size={15} aria-hidden="true" /> {t('guideBooking.cta')}
                    </button>
                  )}
                />
              ))}
            </div>
          )}
        </section>
      </main>
      <BookingDialog
        open={Boolean(bookingGuide)}
        onClose={() => setBookingGuide(null)}
        mode="guide"
        item={bookingGuide}
      />
    </div>
  );
}
