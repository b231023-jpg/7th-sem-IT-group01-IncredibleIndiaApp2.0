import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Backpack, Plus, X } from 'lucide-react';
import api from '../../services/api';

// General packing suggestions (season-agnostic). Not a safety guarantee.
const SUGGESTIONS = [
  'Passport / ID',
  'Tickets and bookings',
  'Phone charger and power bank',
  'Reusable water bottle',
  'Sunscreen and hat',
  'Personal medicines',
  'Comfortable walking shoes',
  'Light jacket or shawl',
  'Copies of important documents',
  'Cash for small vendors',
];

export default function PackingChecklist({ tripId, initialItems = [] }) {
  const { t } = useTranslation();
  const [items, setItems] = useState(initialItems);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems, tripId]);

  async function persist(next) {
    const previous = items;
    setItems(next);
    setBusy(true);
    try {
      const { data } = await api.put(`/trips/${tripId}/packing`, { items: next });
      setItems(data.data);
    } catch (err) {
      setItems(previous);
      toast.error(err.response?.data?.message || t('tripTools.saveError'));
    } finally {
      setBusy(false);
    }
  }

  function addItem(event) {
    event.preventDefault();
    const label = draft.trim();
    if (!label) return;
    if (items.some((item) => item.label.toLowerCase() === label.toLowerCase())) {
      toast.error(t('tripTools.duplicateItem'));
      return;
    }
    persist([...items, { label, checked: false }]);
    setDraft('');
  }

  function toggleItem(index) {
    persist(items.map((item, position) => (position === index ? { ...item, checked: !item.checked } : item)));
  }

  function removeItem(index) {
    persist(items.filter((_, position) => position !== index));
  }

  const done = items.filter((item) => item.checked).length;
  const progress = items.length === 0 ? 0 : Math.round((done / items.length) * 100);

  return (
    <section className="card mt-6 p-5 sm:p-6" aria-labelledby="packing-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="packing-title" className="flex items-center gap-2 font-display text-xl font-semibold">
            <Backpack size={18} aria-hidden="true" /> {t('tripTools.packingTitle')}
          </h2>
          <p className="mt-1 text-xs leading-5 text-navy-800/70 dark:text-porcelain/55">{t('tripTools.packingSubtitle')}</p>
        </div>
        {items.length > 0 && (
          <p className="text-xs font-semibold text-navy-800/70 dark:text-porcelain/55" role="status">
            {t('tripTools.packingProgress', { done, total: items.length })}
          </p>
        )}
      </div>

      {items.length > 0 && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={t('tripTools.packingTitle')}>
          <div className="h-full bg-sage-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-4 rounded-control border border-dashed border-black/10 p-4 text-center dark:border-white/15">
          <p className="text-sm text-navy-800/70 dark:text-porcelain/55">{t('tripTools.packingEmpty')}</p>
          <button
            type="button"
            onClick={() => persist(SUGGESTIONS.map((label) => ({ label, checked: false })))}
            disabled={busy}
            className="btn-secondary mt-3 !px-4 !py-2 text-xs disabled:opacity-40"
          >
            {t('tripTools.packingSuggest')}
          </button>
        </div>
      ) : (
        <ul className="mt-4 space-y-1">
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2 rounded-control px-1 py-1.5 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]">
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => toggleItem(index)}
                id={`packing-${index}`}
              />
              <label htmlFor={`packing-${index}`} className={`min-w-0 flex-1 cursor-pointer text-sm ${item.checked ? 'line-through opacity-60' : ''}`}>
                {item.label}
              </label>
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="text-navy-800/70 hover:text-danger-700 dark:text-porcelain/55"
                aria-label={t('tripTools.removeItem', { name: item.label })}
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={addItem} className="mt-3 flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t('tripTools.addItemPlaceholder')}
          aria-label={t('tripTools.addItemPlaceholder')}
          maxLength={80}
          className="input !py-2 text-sm"
        />
        <button type="submit" disabled={busy} className="btn-secondary !px-3 !py-2 text-xs disabled:opacity-40">
          <Plus size={13} /> {t('tripTools.addItem')}
        </button>
      </form>
    </section>
  );
}
