import ScrollTitle from '../../components/common/ScrollTitle';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Bold, Italic, Link2, List, Send } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import { LANGUAGES } from '../../i18n';
import ImageUploader from '../../components/community/ImageUploader';

const TYPES = ['story', 'question', 'tip', 'photo', 'trip-report'];
const DRAFT_KEY = 'ym_community_draft_v1';

function readDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export default function CreatePost() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const boardParam = searchParams.get('board') || '';

  const draft = useMemo(() => (editId ? null : readDraft()), [editId]);
  const [form, setForm] = useState({
    type: draft?.type || 'story',
    boardSlug: draft?.boardSlug || boardParam,
    title: draft?.title || '',
    body: draft?.body || '',
    language: draft?.language || 'en',
    destinationId: draft?.destinationId || '',
  });
  const [boards, setBoards] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [draftState, setDraftState] = useState(draft ? 'restored' : '');
  const bodyRef = useRef(null);

  useEffect(() => {
    api.get('/community/boards').then(({ data }) => setBoards(data.data || [])).catch(() => setBoards([]));
    api.get('/destinations', { params: { limit: 100 } })
      .then(({ data }) => setDestinations([...(data.data || [])].sort((a, b) => a.name.localeCompare(b.name))))
      .catch(() => setDestinations([]));
  }, []);

  useEffect(() => {
    if (!editId) return;
    api.get(`/community/posts/${editId}`)
      .then(({ data }) => {
        const post = data.data;
        if (!post.viewer?.isAuthor) {
          toast.error(t('community.create.notAuthor'));
          navigate(`/community/post/${editId}`, { replace: true });
          return;
        }
        setForm({
          type: post.type,
          boardSlug: post.board?.slug || '',
          title: post.title,
          body: post.body || '',
          language: post.language,
          destinationId: post.destinationId || '',
        });
        setExistingImages(post.images || []);
      })
      .catch(() => {
        toast.error(t('community.post.loadError'));
        navigate('/community', { replace: true });
      });
  }, [editId, navigate, t]);

  useEffect(() => {
    if (editId) return undefined;
    if (!form.title && !form.body) return undefined;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
        setDraftState('saved');
      } catch {
        setDraftState('');
      }
    }, 700);
    return () => clearTimeout(timer);
  }, [form, editId]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function wrapSelection(before, after = before) {
    const textarea = bodyRef.current;
    if (!textarea) return;
    const { selectionStart: start, selectionEnd: end } = textarea;
    const selected = form.body.slice(start, end) || t('community.create.linkText');
    const next = `${form.body.slice(0, start)}${before}${selected}${after}${form.body.slice(end)}`;
    update('body', next);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function prefixLines(prefix) {
    const textarea = bodyRef.current;
    if (!textarea) return;
    const { selectionStart: start, selectionEnd: end } = textarea;
    const selected = form.body.slice(start, end) || t('community.create.listItem');
    const next = `${form.body.slice(0, start)}${selected
      .split('\n')
      .map((line) => `${prefix}${line}`)
      .join('\n')}${form.body.slice(end)}`;
    update('body', next);
    requestAnimationFrame(() => textarea.focus());
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* storage can be disabled */
    }
    setDraftState('');
    setForm((current) => ({ ...current, title: '', body: '' }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.boardSlug) return toast.error(t('community.create.boardRequired'));
    if (form.title.trim().length < 3) return toast.error(t('community.create.titleTooShort'));
    if (form.body.trim().length < 10) return toast.error(t('community.create.bodyTooShort'));
    if (images.some((image) => !image.alt.trim())) return toast.error(t('community.create.altRequired'));

    setBusy(true);
    try {
      let imageIds;
      if (!editId && images.length) {
        const data = new FormData();
        images.forEach((image) => data.append('images', image.file));
        data.append('alts', JSON.stringify(images.map((image) => image.alt.trim())));
        const uploaded = await api.post('/community/uploads', data);
        imageIds = uploaded.data.data.map((image) => image.id);
      }

      const payload = {
        boardSlug: form.boardSlug,
        type: form.type,
        title: form.title.trim(),
        body: form.body,
        language: form.language,
        destinationId: form.destinationId || null,
      };
      if (imageIds) payload.imageIds = imageIds;

      const { data } = editId
        ? await api.put(`/community/posts/${editId}`, payload)
        : await api.post('/community/posts', payload);

      if (!editId) {
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          /* ignore */
        }
      }
      toast.success(editId ? t('community.create.updated') : t('community.create.published'));
      navigate(`/community/post/${data.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || t('community.create.error'));
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <div className="page-shell py-16">
        <div className="mx-auto max-w-lg rounded-card border border-stone bg-white p-8 text-center dark:border-white/10 dark:bg-white/[0.04]">
          <ScrollTitle as="h1" className="font-display text-3xl font-semibold">{t('community.create.loginTitle')}</ScrollTitle>
          <p className="mt-3 text-sm text-charcoal-800/80 dark:text-ivory/80">{t('community.create.loginBody')}</p>
          <Link to="/login" className="btn-primary mt-6">{t('nav.login')}</Link>
        </div>
      </div>
    );
  }

  const stateBoards = boards.filter((board) => board.kind === 'state');
  const themeBoards = boards.filter((board) => board.kind === 'theme');

  return (
    <div className="page-shell py-6 sm:py-8">
      <header>
        <p className="eyebrow">{t('community.create.eyebrow')}</p>
        <ScrollTitle as="h1" className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          {editId ? t('community.create.editTitle') : t('community.create.title')}
        </ScrollTitle>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">
          {t('community.create.subtitle')}
        </p>
      </header>

      <form onSubmit={submit} className="mt-7 max-w-3xl space-y-6">
        <fieldset>
          <legend className="text-sm font-semibold">{t('community.create.type')}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TYPES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={form.type === value}
                onClick={() => update('type', value)}
                className={`rounded-control border px-3 py-2 text-sm font-medium ${
                  form.type === value
                    ? 'border-charcoal-950 bg-charcoal-950 text-ivory dark:border-ivory dark:bg-white dark:text-charcoal-950'
                    : 'border-stone bg-white text-charcoal-800 dark:border-white/15 dark:bg-white/[0.04] dark:text-ivory'
                }`}
              >
                {t(`community.types.${value}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="post-board" className="text-sm font-semibold">{t('community.create.board')}</label>
          <select id="post-board" value={form.boardSlug} onChange={(event) => update('boardSlug', event.target.value)} required className="input mt-2">
            <option value="">{t('community.create.boardPlaceholder')}</option>
            <optgroup label={t('community.boards.states')}>
              {stateBoards.map((board) => <option key={board.id} value={board.slug}>{board.name}</option>)}
            </optgroup>
            <optgroup label={t('community.boards.themes')}>
              {themeBoards.map((board) => <option key={board.id} value={board.slug}>{board.name}</option>)}
            </optgroup>
          </select>
        </div>

        <div>
          <label htmlFor="post-title" className="text-sm font-semibold">{t('community.create.postTitle')}</label>
          <input
            id="post-title"
            type="text"
            value={form.title}
            onChange={(event) => update('title', event.target.value)}
            maxLength={150}
            required
            className="input mt-2"
            placeholder={t('community.create.titlePlaceholder')}
          />
          <p className="mt-1 text-end text-xs text-charcoal-800/80 dark:text-ivory/80">{form.title.length}/150</p>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="post-body" className="text-sm font-semibold">{t('community.create.body')}</label>
            <div className="flex items-center gap-1 rounded-control border border-stone bg-white p-1 dark:border-white/15 dark:bg-white/[0.04]" role="toolbar" aria-label={t('community.create.formatting')}>
              <button type="button" onClick={() => wrapSelection('**')} className="btn-ghost !min-h-[32px] !px-2" aria-label={t('community.create.bold')}><Bold size={15} aria-hidden="true" /></button>
              <button type="button" onClick={() => wrapSelection('*')} className="btn-ghost !min-h-[32px] !px-2" aria-label={t('community.create.italic')}><Italic size={15} aria-hidden="true" /></button>
              <button type="button" onClick={() => prefixLines('- ')} className="btn-ghost !min-h-[32px] !px-2" aria-label={t('community.create.list')}><List size={15} aria-hidden="true" /></button>
              <button type="button" onClick={() => wrapSelection('[', '](https://)')} className="btn-ghost !min-h-[32px] !px-2" aria-label={t('community.create.link')}><Link2 size={15} aria-hidden="true" /></button>
            </div>
          </div>
          <textarea
            id="post-body"
            ref={bodyRef}
            value={form.body}
            onChange={(event) => update('body', event.target.value)}
            rows={10}
            maxLength={10000}
            required
            className="input mt-2 resize-y font-sans"
            placeholder={t('community.create.bodyPlaceholder')}
          />
          <p className="mt-1 text-end text-xs text-charcoal-800/80 dark:text-ivory/80">{form.body.length}/10,000</p>
          <p className="mt-1 text-xs text-charcoal-800/80 dark:text-ivory/80">{t('community.create.formattingHint')}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="post-destination" className="text-sm font-semibold">{t('community.create.destination')}</label>
            <select id="post-destination" value={form.destinationId} onChange={(event) => update('destinationId', event.target.value)} className="input mt-2">
              <option value="">{t('community.create.noDestination')}</option>
              {destinations.map((destination) => (
                <option key={destination._id} value={destination._id}>{destination.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="post-language" className="text-sm font-semibold">{t('community.create.language')}</label>
            <select id="post-language" value={form.language} onChange={(event) => update('language', event.target.value)} className="input mt-2">
              {LANGUAGES.map((language) => (
                <option key={language.code} value={language.code}>{language.native}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold">{t('community.create.images')}</h2>
          {editId ? (
            existingImages.length ? (
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {existingImages.map((image) => (
                  <img key={image.url} src={image.url} alt={image.alt} className="h-24 w-full rounded-control object-cover" />
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-charcoal-800/80 dark:text-ivory/80">{t('community.create.noImages')}</p>
            )
          ) : (
            <div className="mt-2">
              <ImageUploader items={images} onChange={setImages} error={(message) => toast.error(message)} />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-stone pt-5 dark:border-white/10">
          <button type="submit" disabled={busy} className="btn-accent">
            <Send size={16} aria-hidden="true" />
            {editId ? t('community.create.saveChanges') : t('community.create.publish')}
          </button>
          <Link to={editId ? `/community/post/${editId}` : '/community'} className="btn-secondary">
            {t('common.cancel')}
          </Link>
          {!editId && (
            <span className="ms-auto flex items-center gap-2 text-xs text-charcoal-800/80 dark:text-ivory/80" aria-live="polite">
              {draftState === 'saved' && t('community.create.draftSaved')}
              {draftState === 'restored' && t('community.create.draftRestored')}
              {(form.title || form.body) && (
                <button type="button" onClick={clearDraft} className="underline">
                  {t('community.create.clearDraft')}
                </button>
              )}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
