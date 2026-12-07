import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import BoardSidebar from './BoardSidebar';

// Native dialog so Escape, focus trapping and the backdrop come from the
// browser. On desktop the same list lives in a sticky sidebar.
export default function BoardDrawer({ open, onClose, boards, activeSlug }) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="m-0 h-full max-h-none w-[min(88vw,20rem)] max-w-none rounded-none border-e border-stone bg-white p-0 text-charcoal-950 backdrop:bg-charcoal-950/70 dark:border-white/10 dark:bg-charcoal-950 dark:text-ivory"
      aria-label={t('community.boards.drawerTitle')}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-stone px-4 py-3 dark:border-white/10">
          <h2 className="font-display text-xl font-semibold">{t('community.boards.drawerTitle')}</h2>
          <button type="button" onClick={onClose} className="btn-ghost !p-2" aria-label={t('common.close')}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <BoardSidebar boards={boards} activeSlug={activeSlug} onNavigate={onClose} />
        </div>
      </div>
    </dialog>
  );
}
