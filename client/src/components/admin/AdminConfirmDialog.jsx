import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

export default function AdminConfirmDialog({ open, title, body, confirmLabel, busy, onConfirm, onCancel }) {
  const { t } = useTranslation();
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    return undefined;
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClose={onCancel}
      aria-labelledby="admin-confirm-title"
      className="w-[min(92vw,26rem)] rounded-card border border-stone bg-white p-6 backdrop:bg-charcoal-950/50 dark:border-white/10 dark:bg-charcoal-900"
    >
      <h2 id="admin-confirm-title" className="font-display text-xl font-semibold">
        {title}
      </h2>
      {body && <p className="mt-2 text-sm text-charcoal-800/80 dark:text-ivory/80">{body}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn-ghost !px-4 !py-2 text-sm">
          {t('admin.cancel')}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="btn-primary !px-4 !py-2 text-sm disabled:opacity-50"
        >
          {busy ? t('admin.saving') : confirmLabel || t('admin.delete')}
        </button>
      </div>
    </dialog>
  );
}
