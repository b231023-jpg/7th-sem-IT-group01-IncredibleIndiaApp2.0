import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function PhotoGallery({ images = [], title, variant = 'preview', triggerClassName = '' }) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  // Accept plain URL strings (catalogue images) or {url, alt} objects (community
  // posts), so each photo keeps its own alt text where one exists.
  const photos = images
    .map((image) => (typeof image === 'string' ? { url: image, alt: title } : image))
    .filter((image, index, list) => image?.url && list.findIndex((entry) => entry?.url === image.url) === index);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) {
      dialog.close();
      triggerRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'ArrowRight') setActiveIndex((index) => (index + 1) % photos.length);
      if (event.key === 'ArrowLeft') setActiveIndex((index) => (index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, photos.length]);

  if (photos.length === 0) return null;

  function openAt(index) {
    setActiveIndex(index);
    setOpen(true);
  }

  return (
    <>
      {variant === 'hero' ? (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => openAt(0)}
          className="media-control !h-auto !w-auto !rounded-control !border-white/30 !bg-charcoal-950/85 !px-4 !py-2.5 backdrop-blur-sm"
          aria-label={t('details.openGallery', { title })}
        >
          <Images size={16} aria-hidden="true" /> {t('details.viewGallery', { count: photos.length })}
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => openAt(0)}
          className={`group relative block min-h-44 w-full overflow-hidden rounded-card bg-charcoal-950 text-start ${triggerClassName}`}
          aria-label={t('details.openGallery', { title })}
        >
          <img src={photos[0].url} alt={photos[0].alt || title} loading="lazy" className="h-full min-h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
          <span className="absolute inset-0 bg-gradient-to-t from-charcoal-950/65 via-transparent to-transparent" />
          <span className="absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-control bg-charcoal-950/85 px-3 py-2 text-sm font-semibold text-white backdrop-blur-sm">
            <Images size={15} aria-hidden="true" /> {t('details.viewGallery', { count: photos.length })}
          </span>
        </button>
      )}

      <dialog
        ref={dialogRef}
        className="m-auto max-h-[92svh] w-[min(96vw,72rem)] overflow-hidden rounded-card border border-white/15 bg-charcoal-950 p-0 text-white shadow-glass backdrop:bg-charcoal-950/85"
        aria-label={t('details.galleryTitle', { title })}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        <div className="relative flex min-h-[60svh] items-center justify-center sm:min-h-[75svh]">
          <img
            key={photos[activeIndex].url}
            src={photos[activeIndex].url}
            alt={photos[activeIndex].alt || `${title} — ${activeIndex + 1}`}
            className="max-h-[86svh] w-full object-contain"
          />
          <button type="button" onClick={() => setOpen(false)} className="media-control absolute end-4 top-4" aria-label={t('common.close')}>
            <X size={20} aria-hidden="true" />
          </button>
          {photos.length > 1 && (
            <>
              <button type="button" onClick={() => setActiveIndex((activeIndex - 1 + photos.length) % photos.length)} className="media-control absolute start-4 top-1/2 -translate-y-1/2" aria-label={t('details.previousPhoto')}>
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setActiveIndex((activeIndex + 1) % photos.length)} className="media-control absolute end-4 top-1/2 -translate-y-1/2" aria-label={t('details.nextPhoto')}>
                <ChevronRight size={22} aria-hidden="true" />
              </button>
              <span className="absolute bottom-4 start-1/2 -translate-x-1/2 rounded-full bg-charcoal-950/85 px-3 py-1 text-xs">{activeIndex + 1} / {photos.length}</span>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
