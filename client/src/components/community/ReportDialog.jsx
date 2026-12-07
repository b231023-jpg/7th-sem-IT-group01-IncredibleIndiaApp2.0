import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Flag, X } from 'lucide-react';
import api from '../../services/api';

const REASONS = ['spam', 'harassment', 'misinformation', 'off-topic', 'other'];

export default function ReportDialog({ open, targetType, targetId, onClose }) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post(`/community/${targetType === 'post' ? 'posts' : 'comments'}/${targetId}/report`, {
        reason,
        details,
      });
      toast.success(data?.data?.hidden ? t('community.report.autoHidden') : t('community.report.sent'));
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || t('community.report.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-[min(94vw,32rem)] rounded-card border border-stone bg-white p-0 text-charcoal-950 shadow-glass backdrop:bg-charcoal-950/70 dark:border-white/10 dark:bg-charcoal-950 dark:text-ivory"
      aria-label={t('community.report.title')}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
    >
      <form onSubmit={submit} className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
            <Flag size={18} className="text-danger-700 dark:text-danger-300" aria-hidden="true" />
            {t('community.report.title')}
          </h2>
          <button type="button" onClick={onClose} className="btn-ghost !p-2" aria-label={t('common.close')}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('community.report.intro')}</p>

        <label className="mt-5 block text-sm font-medium" htmlFor="report-reason">
          {t('community.report.reason')}
        </label>
        <select
          id="report-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="input mt-2"
        >
          {REASONS.map((value) => (
            <option key={value} value={value}>
              {t(`community.report.reasons.${value}`)}
            </option>
          ))}
        </select>

        <label className="mt-4 block text-sm font-medium" htmlFor="report-details">
          {t('community.report.details')}
        </label>
        <textarea
          id="report-details"
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          maxLength={500}
          rows={3}
          className="input mt-2 resize-y"
          placeholder={t('community.report.detailsPlaceholder')}
        />

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">
            {t('common.cancel')}
          </button>
          <button type="submit" disabled={busy} className="btn-primary">
            {t('community.report.submit')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
