import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ImagePlus, Trash2 } from 'lucide-react';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export default function ImageUploader({ items, onChange, max = 4, error }) {
  const { t } = useTranslation();
  const inputRef = useRef(null);

  function addFiles(fileList) {
    const next = [...items];
    const problems = [];
    for (const file of Array.from(fileList)) {
      if (next.length >= max) {
        problems.push(t('community.create.tooManyImages', { max }));
        break;
      }
      if (!ACCEPTED.includes(file.type)) {
        problems.push(t('community.create.imageType'));
        continue;
      }
      if (file.size > MAX_BYTES) {
        problems.push(t('community.create.imageSize'));
        continue;
      }
      next.push({ file, url: URL.createObjectURL(file), alt: '' });
    }
    onChange(next);
    if (problems.length) error?.(problems[0]);
  }

  function updateAlt(index, value) {
    onChange(items.map((item, itemIndex) => (itemIndex === index ? { ...item, alt: value } : item)));
  }

  function remove(index) {
    const copy = [...items];
    const [removed] = copy.splice(index, 1);
    if (removed?.url?.startsWith('blob:')) URL.revokeObjectURL(removed.url);
    onChange(copy);
  }

  return (
    <div>
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          addFiles(event.dataTransfer.files);
        }}
        className="rounded-card border border-dashed border-stone bg-white/60 p-4 text-center dark:border-white/20 dark:bg-white/[0.02]"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = '';
          }}
        />
        <button type="button" onClick={() => inputRef.current?.click()} className="btn-secondary !min-h-[38px] !py-2 text-sm" disabled={items.length >= max}>
          <ImagePlus size={16} aria-hidden="true" />
          {t('community.create.addImages')}
        </button>
        <p className="mt-2 text-xs text-charcoal-800/80 dark:text-ivory/80">
          {t('community.create.imageHint', { max })}
        </p>
      </div>

      {items.length > 0 && (
        <ul className="mt-3 space-y-3">
          {items.map((item, index) => (
            <li key={item.url} className="flex flex-wrap gap-3 rounded-card border border-stone bg-white p-3 dark:border-white/10 dark:bg-white/[0.04]">
              <img src={item.url} alt={item.alt || ''} className="h-20 w-24 rounded-control object-cover" />
              <div className="min-w-[12rem] flex-1">
                <label htmlFor={`alt-${index}`} className="text-xs font-semibold">
                  {t('community.create.altLabel')} <span aria-hidden="true">*</span>
                </label>
                <input
                  id={`alt-${index}`}
                  type="text"
                  value={item.alt}
                  onChange={(event) => updateAlt(index, event.target.value)}
                  maxLength={300}
                  required
                  placeholder={t('community.create.altPlaceholder')}
                  className="input mt-1 !min-h-[38px] !py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="btn-ghost mt-1 !min-h-[32px] !px-0 text-xs text-danger-700 dark:text-danger-300"
                >
                  <Trash2 size={13} aria-hidden="true" />
                  {t('community.create.removeImage')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
