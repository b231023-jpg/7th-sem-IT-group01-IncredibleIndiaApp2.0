import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import {
  Check,
  Copy,
  Download,
  Link2,
  Loader2,
  Lock,
  QrCode,
  RefreshCw,
  Share2,
  X,
} from 'lucide-react';
import api from '../../services/api';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(field);
      return copied;
    } catch {
      return false;
    }
  }
}

export default function ShareTripDialog({ trip, open, onClose, onUpdated }) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const qrBlobRef = useRef(null);
  const [share, setShare] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [pending, setPending] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open || !trip?._id) return undefined;
    let active = true;
    setLoading(true);
    setLoadError(false);
    setShare(null);
    api.get(`/trips/${trip._id}/share`)
      .then(({ data }) => {
        if (active) setShare(data.data);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [open, trip?._id]);

  useEffect(() => {
    if (!open || !share?.enabled || !share?.token || !share?.qrPath) {
      setQrUrl('');
      qrBlobRef.current = null;
      return undefined;
    }
    let active = true;
    setQrError(false);
    setQrUrl('');
    api.get(share.qrPath, { responseType: 'blob' })
      .then(({ data }) => {
        if (!active) return;
        qrBlobRef.current = data;
        setQrUrl(URL.createObjectURL(data));
      })
      .catch(() => {
        if (active) setQrError(true);
      });
    return () => { active = false; };
  }, [open, share?.enabled, share?.token, share?.qrPath]);

  useEffect(() => () => {
    if (qrUrl) URL.revokeObjectURL(qrUrl);
  }, [qrUrl]);

  function applyShare(nextShare) {
    setShare(nextShare);
    onUpdated?.(nextShare);
  }

  async function saveShare(patch, successMessage) {
    setPending(true);
    try {
      const { data } = await api.put(`/trips/${trip._id}/share`, patch);
      applyShare(data.data);
      if (successMessage) toast.success(successMessage);
    } catch {
      toast.error(t('share.updateError'));
    } finally {
      setPending(false);
    }
  }

  async function handleRegenerate() {
    if (!window.confirm(t('share.regenerateConfirm'))) return;
    setPending(true);
    try {
      const { data } = await api.post(`/trips/${trip._id}/share/regenerate`);
      applyShare(data.data);
      toast.success(t('share.regenerateSuccess'));
    } catch {
      toast.error(t('share.updateError'));
    } finally {
      setPending(false);
    }
  }

  async function handleDisable() {
    if (!window.confirm(t('share.disableConfirm'))) return;
    await saveShare({ enabled: false }, t('share.disabledSuccess'));
  }

  async function handleCopy() {
    if (!share?.shareUrl) return;
    const copied = await copyText(share.shareUrl);
    if (copied) toast.success(t('share.copied'));
    else toast.error(t('share.copyError'));
  }

  function handleDownload() {
    const blob = qrBlobRef.current;
    if (!blob) {
      toast.error(t('share.downloadError'));
      return;
    }
    const slug = (trip?.title || 'trip')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'trip';
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `incredible-india-${slug}-qr.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
  }

  function closeDialog() {
    onClose?.();
  }

  const privateShare = share?.enabled && share?.visibility === 'private';

  return (
    <dialog
      ref={dialogRef}
      onClose={closeDialog}
      onCancel={closeDialog}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeDialog();
      }}
      aria-labelledby="share-trip-title"
      className="m-auto w-[min(94vw,34rem)] max-h-[90vh] overflow-y-auto rounded-card border border-stone bg-white p-0 text-charcoal-950 shadow-glass backdrop:bg-charcoal-950/60 dark:border-white/10 dark:bg-charcoal-900 dark:text-ivory"
    >
      <div className="flex items-start justify-between gap-4 border-b border-stone p-5 sm:p-6 dark:border-white/10">
        <div>
          <p className="eyebrow">{t('share.eyebrow', { defaultValue: t('common.share') })}</p>
          <h2 id="share-trip-title" className="mt-1 font-display text-2xl font-semibold">
            {t('share.title')}
          </h2>
          <p className="mt-1 text-sm text-charcoal-800/80 dark:text-ivory/80">
            {t('share.subtitle', { title: trip?.title || '' })}
          </p>
        </div>
        <button
          type="button"
          onClick={closeDialog}
          className="btn-ghost !min-h-0 !p-2"
          aria-label={t('share.close')}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {loading && (
          <p role="status" className="flex items-center gap-2 text-sm text-charcoal-800/80 dark:text-ivory/80">
            <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            {t('share.loading')}
          </p>
        )}

        {loadError && !loading && (
          <div role="alert" className="rounded-control border border-danger-300/60 bg-danger-50 p-4 text-sm text-danger-800 dark:border-danger-400/30 dark:bg-danger-500/10 dark:text-danger-200">
            <p>{t('share.loadError')}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setLoadError(false);
                api.get(`/trips/${trip._id}/share`)
                  .then(({ data }) => setShare(data.data))
                  .catch(() => setLoadError(true))
                  .finally(() => setLoading(false));
              }}
              className="btn-secondary mt-3 !min-h-0 !px-4 !py-2 text-xs"
            >
              {t('share.retry')}
            </button>
          </div>
        )}

        {share && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-white p-4 dark:bg-white/[0.05]">
              <p className="flex items-center gap-2 text-sm font-semibold">
                {share.enabled
                  ? <Check size={16} className="text-success-700 dark:text-success-300" aria-hidden="true" />
                  : <Lock size={16} className="text-charcoal-800/80 dark:text-ivory/80" aria-hidden="true" />}
                {share.enabled ? t('share.enabled') : t('share.disabled')}
              </p>
              {share.enabled ? (
                <button
                  type="button"
                  onClick={handleDisable}
                  disabled={pending}
                  className="btn-ghost !min-h-0 !px-3 !py-2 text-xs text-danger-700 dark:text-danger-300"
                >
                  {t('share.disable')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => saveShare({ enabled: true, visibility: 'link' }, t('share.enableSuccess'))}
                  disabled={pending}
                  className="btn-primary !min-h-0 !px-4 !py-2 text-xs"
                >
                  {pending ? <Loader2 size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Share2 size={14} aria-hidden="true" />}
                  {t('share.enable')}
                </button>
              )}
            </div>

            {share.enabled && (
              <>
                <fieldset className="rounded-control border border-stone p-4 dark:border-white/10">
                  <legend className="px-1 text-sm font-semibold">{t('share.visibility')}</legend>
                  <div className="mt-2 space-y-3">
                    <label className="flex cursor-pointer items-start gap-3 text-sm">
                      <input
                        type="radio"
                        name="share-visibility"
                        value="link"
                        checked={share.visibility === 'link'}
                        disabled={pending}
                        onChange={() => saveShare({ visibility: 'link' })}
                        className="mt-1 h-4 w-4 accent-gold-600"
                      />
                      <span>
                        <span className="font-medium">{t('share.linkOption')}</span>
                        <span className="mt-0.5 block text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">
                          {t('share.linkOptionHint')}
                        </span>
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-3 text-sm">
                      <input
                        type="radio"
                        name="share-visibility"
                        value="private"
                        checked={share.visibility === 'private'}
                        disabled={pending}
                        onChange={() => saveShare({ visibility: 'private' })}
                        className="mt-1 h-4 w-4 accent-gold-600"
                      />
                      <span>
                        <span className="font-medium">{t('share.privateOption')}</span>
                        <span className="mt-0.5 block text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">
                          {t('share.privateOptionHint')}
                        </span>
                      </span>
                    </label>
                  </div>
                </fieldset>

                <p
                  role="note"
                  className={`rounded-control p-3 text-xs leading-5 ${
                    privateShare
                      ? 'bg-warning-50 text-warning-900 dark:bg-warning-500/10 dark:text-warning-200'
                      : 'bg-sage-50 text-charcoal-800 dark:bg-sage-500/10 dark:text-sage-200'
                  }`}
                >
                  {privateShare ? t('share.privateNotice') : t('share.publicNotice')}
                </p>

                <div>
                  <label htmlFor="share-link" className="text-sm font-semibold">{t('share.copy')}</label>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <input
                      id="share-link"
                      type="text"
                      readOnly
                      value={share.shareUrl || ''}
                      onFocus={(event) => event.target.select()}
                      className="input !text-xs"
                    />
                    <button type="button" onClick={handleCopy} className="btn-secondary !min-h-0 shrink-0 !px-4 !py-2 text-xs">
                      <Copy size={14} aria-hidden="true" /> {t('share.copy')}
                    </button>
                  </div>
                </div>

                <div className="rounded-control border border-stone p-4 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <QrCode size={17} className="text-charcoal-700 dark:text-gold-300" aria-hidden="true" />
                    <h3 className="font-display text-lg font-semibold">{t('share.qrTitle')}</h3>
                  </div>
                  <p className="mt-1 text-xs text-charcoal-800/80 dark:text-ivory/80">{t('share.qrHint')}</p>

                  <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
                    <div className="flex h-44 w-44 shrink-0 items-center justify-center rounded-control bg-white p-2">
                      {qrError ? (
                        <span className="px-3 text-center text-xs text-danger-700">{t('share.qrError')}</span>
                      ) : qrUrl ? (
                        <img src={qrUrl} alt={t('share.qrTitle')} width={160} height={160} className="h-40 w-40" />
                      ) : (
                        <span className="flex items-center gap-2 px-3 text-center text-xs text-charcoal-800/80">
                          <Loader2 size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                          {t('share.qrGenerating')}
                        </span>
                      )}
                    </div>
                    <div className="flex w-full flex-col gap-2">
                      <button
                        type="button"
                        onClick={handleDownload}
                        disabled={!qrUrl}
                        className="btn-secondary !min-h-0 !px-4 !py-2 text-xs"
                      >
                        <Download size={14} aria-hidden="true" /> {t('share.download')}
                      </button>
                      <button
                        type="button"
                        onClick={handleRegenerate}
                        disabled={pending}
                        className="btn-ghost !min-h-0 !px-4 !py-2 text-xs"
                      >
                        <RefreshCw size={14} aria-hidden="true" /> {t('share.regenerate')}
                      </button>
                      <p className="flex items-start gap-1.5 text-[11px] leading-4 text-charcoal-800/80 dark:text-ivory/80">
                        <Link2 size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                        {t('share.privacyNote')}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
