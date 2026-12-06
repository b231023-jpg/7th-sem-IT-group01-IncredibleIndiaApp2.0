import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function AdminPagination({ pagination, onPage }) {
  const { t } = useTranslation();
  if (!pagination || pagination.pages <= 1) return null;

  const { page, pages } = pagination;

  return (
    <nav className="mt-6 flex items-center justify-between gap-4" aria-label={t('admin.pageOf', { page, pages })}>
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page <= 1}
        className="btn-secondary !px-4 !py-2 text-xs disabled:opacity-40"
      >
        <ChevronLeft size={14} /> {t('admin.prev')}
      </button>
      <p className="text-xs text-navy-800/70 dark:text-porcelain/55">{t('admin.pageOf', { page, pages })}</p>
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page >= pages}
        className="btn-secondary !px-4 !py-2 text-xs disabled:opacity-40"
      >
        {t('admin.next')} <ChevronRight size={14} />
      </button>
    </nav>
  );
}
