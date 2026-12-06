import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Wallet, Plus, Trash2, ArrowRight, Users } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/constants';
import { SkeletonLine } from '../common/Skeleton';

const EMPTY_EXPENSE = { description: '', amountINR: '', paidBy: '', sharedWith: [] };

export default function BudgetSplitter({ tripId }) {
  const { t } = useTranslation();
  const [budget, setBudget] = useState(null);
  const [error, setError] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [form, setForm] = useState(EMPTY_EXPENSE);
  const [busy, setBusy] = useState(false);

  async function load() {
    setError(false);
    try {
      const { data } = await api.get(`/trips/${tripId}/budget`);
      setBudget(data.data);
      setForm((current) => ({
        ...current,
        paidBy: current.paidBy || data.data.participants[0]?.id || '',
      }));
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, [tripId]); // eslint-disable-line react-hooks/exhaustive-deps

  const participants = budget?.participants || [];

  async function saveParticipants(names) {
    setBusy(true);
    try {
      const { data } = await api.put(`/trips/${tripId}/participants`, { participants: names });
      setBudget(data.data);
      setForm((current) => ({
        ...current,
        paidBy: data.data.participants.some((participant) => participant.id === current.paidBy)
          ? current.paidBy
          : data.data.participants[0]?.id || '',
        sharedWith: current.sharedWith.filter((id) => data.data.participants.some((participant) => participant.id === id)),
      }));
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || t('tripTools.saveError'));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function addParticipant(event) {
    event.preventDefault();
    const name = nameDraft.trim();
    if (!name) return;
    if (participants.some((participant) => participant.name.toLowerCase() === name.toLowerCase())) {
      toast.error(t('tripTools.duplicateParticipant'));
      return;
    }
    if (await saveParticipants([...participants.map((participant) => participant.name), name])) {
      setNameDraft('');
    }
  }

  async function removeParticipant(id) {
    await saveParticipants(participants.filter((participant) => participant.id !== id).map((participant) => participant.name));
  }

  async function addExpense(event) {
    event.preventDefault();
    if (!form.description.trim() || !Number(form.amountINR) || !form.paidBy) {
      toast.error(t('tripTools.expenseError'));
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post(`/trips/${tripId}/expenses`, {
        description: form.description,
        amountINR: Number(form.amountINR),
        paidBy: form.paidBy,
        sharedWith: form.sharedWith,
      });
      setBudget(data.data);
      setForm({ ...EMPTY_EXPENSE, paidBy: form.paidBy });
    } catch (err) {
      toast.error(err.response?.data?.message || t('tripTools.saveError'));
    } finally {
      setBusy(false);
    }
  }

  async function removeExpense(id) {
    setBusy(true);
    try {
      const { data } = await api.delete(`/trips/${tripId}/expenses/${id}`);
      setBudget(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || t('tripTools.saveError'));
    } finally {
      setBusy(false);
    }
  }

  function toggleShared(id) {
    setForm((current) => ({
      ...current,
      sharedWith: current.sharedWith.includes(id)
        ? current.sharedWith.filter((value) => value !== id)
        : [...current.sharedWith, id],
    }));
  }

  if (error) {
    return (
      <section className="card mt-6 p-5 sm:p-6" aria-labelledby="budget-title">
        <h2 id="budget-title" className="font-display text-xl font-semibold">{t('tripTools.budgetTitle')}</h2>
        <p className="mt-3 text-sm text-navy-800/70 dark:text-porcelain/55">
          {t('tripTools.budgetError')}{' '}
          <button type="button" onClick={load} className="font-semibold underline">{t('common.retry', 'Retry')}</button>
        </p>
      </section>
    );
  }

  if (!budget) {
    return (
      <section className="card mt-6 space-y-3 p-5 sm:p-6" aria-label={t('tripTools.budgetTitle')}>
        <SkeletonLine className="h-6 w-1/3" />
        <SkeletonLine className="h-24 w-full" />
      </section>
    );
  }

  return (
    <section className="card mt-6 p-5 sm:p-6" aria-labelledby="budget-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="budget-title" className="flex items-center gap-2 font-display text-xl font-semibold">
            <Wallet size={18} aria-hidden="true" /> {t('tripTools.budgetTitle')}
          </h2>
          <p className="mt-1 text-xs leading-5 text-navy-800/70 dark:text-porcelain/55">{t('tripTools.budgetSubtitle')}</p>
        </div>
        <p className="rounded-control bg-mist px-3 py-1.5 text-xs font-semibold dark:bg-white/10">
          {t('tripTools.totalSpent')}: {formatINR(budget.totalSpent)}
        </p>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-800/70 dark:text-porcelain/55">
            <Users size={13} aria-hidden="true" /> {t('tripTools.participants')}
          </h3>
          {participants.length === 0 ? (
            <p className="mt-2 text-sm text-navy-800/70 dark:text-porcelain/55">{t('tripTools.participantsEmpty')}</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {participants.map((participant) => (
                <li key={participant.id} className="flex items-center justify-between gap-2 rounded-control bg-porcelain px-3 py-2 text-sm dark:bg-white/[0.06]">
                  <span className="min-w-0 truncate font-medium">{participant.name}</span>
                  <button
                    type="button"
                    onClick={() => removeParticipant(participant.id)}
                    disabled={busy}
                    className="text-danger-700 disabled:opacity-40"
                    aria-label={t('tripTools.removeParticipant', { name: participant.name })}
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form onSubmit={addParticipant} className="mt-2 flex gap-2">
            <input
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value)}
              placeholder={t('tripTools.participantName')}
              aria-label={t('tripTools.participantName')}
              maxLength={60}
              className="input !py-2 text-sm"
            />
            <button type="submit" disabled={busy} className="btn-secondary !px-3 !py-2 text-xs disabled:opacity-40">
              <Plus size={13} /> {t('tripTools.addParticipant')}
            </button>
          </form>
        </div>

        <div>
          {participants.length === 0 ? (
            <p className="text-sm text-navy-800/70 dark:text-porcelain/55">{t('tripTools.expensesBlocked')}</p>
          ) : (
            <>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-800/70 dark:text-porcelain/55">
                {t('tripTools.expenses')}
              </h3>
              {budget.expenses.length === 0 ? (
                <p className="mt-2 text-sm text-navy-800/70 dark:text-porcelain/55">{t('tripTools.expensesEmpty')}</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {budget.expenses.map((expense) => (
                    <li key={expense.id} className="flex items-center justify-between gap-2 rounded-control bg-porcelain px-3 py-2 text-sm dark:bg-white/[0.06]">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{expense.description}</span>
                        <span className="block text-xs text-navy-800/70 dark:text-porcelain/55">
                          {t('tripTools.paidBy', { name: expense.paidByName })}
                          {expense.sharedWith.length === 0
                            ? ` · ${t('tripTools.splitEveryone')}`
                            : ` · ${t('tripTools.splitBetween', { count: expense.sharedWith.length })}`}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="font-medium">{formatINR(expense.amountINR)}</span>
                        <button
                          type="button"
                          onClick={() => removeExpense(expense.id)}
                          disabled={busy}
                          className="text-danger-700 disabled:opacity-40"
                          aria-label={t('tripTools.removeExpense', { name: expense.description })}
                        >
                          <Trash2 size={14} />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={addExpense} className="mt-3 space-y-2">
                <input
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder={t('tripTools.expenseDescription')}
                  aria-label={t('tripTools.expenseDescription')}
                  maxLength={120}
                  className="input !py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.amountINR}
                    onChange={(event) => setForm({ ...form, amountINR: event.target.value })}
                    placeholder={t('tripTools.amount')}
                    aria-label={t('tripTools.amount')}
                    className="input !w-32 !py-2 text-sm"
                  />
                  <select
                    value={form.paidBy}
                    onChange={(event) => setForm({ ...form, paidBy: event.target.value })}
                    aria-label={t('tripTools.paidByLabel')}
                    className="input !py-2 text-sm"
                  >
                    {participants.map((participant) => (
                      <option key={participant.id} value={participant.id}>
                        {t('tripTools.paidByOption', { name: participant.name })}
                      </option>
                    ))}
                  </select>
                </div>
                <fieldset>
                  <legend className="text-xs font-medium text-navy-800/70 dark:text-porcelain/60">{t('tripTools.splitWith')}</legend>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {participants.map((participant) => (
                      <label key={participant.id} className="inline-flex items-center gap-1.5 rounded-control border border-black/10 px-2.5 py-1 text-xs dark:border-white/15">
                        <input
                          type="checkbox"
                          checked={form.sharedWith.includes(participant.id)}
                          onChange={() => toggleShared(participant.id)}
                        />
                        {participant.name}
                      </label>
                    ))}
                  </div>
                  {form.sharedWith.length === 0 && (
                    <p className="mt-1 text-[11px] text-navy-800/70 dark:text-porcelain/55">{t('tripTools.splitEveryone')}</p>
                  )}
                </fieldset>
                <button type="submit" disabled={busy} className="btn-primary !px-4 !py-2 text-xs disabled:opacity-50">
                  <Plus size={13} /> {t('tripTools.addExpense')}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {budget.expenses.length > 0 && (
        <div className="mt-6 grid gap-5 border-t border-black/[0.07] pt-5 dark:border-white/10 lg:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-800/70 dark:text-porcelain/55">{t('tripTools.balances')}</h3>
            <ul className="mt-2 space-y-1.5">
              {budget.balances.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate">{entry.name}</span>
                  <span className={`shrink-0 font-medium ${entry.balance > 0 ? 'text-sage-700 dark:text-sage-300' : entry.balance < 0 ? 'text-danger-700 dark:text-danger-300' : 'text-navy-800/70 dark:text-porcelain/55'}`}>
                    {entry.balance > 0
                      ? t('tripTools.isOwed', { amount: formatINR(entry.balance) })
                      : entry.balance < 0
                        ? t('tripTools.owes', { amount: formatINR(Math.abs(entry.balance)) })
                        : t('tripTools.settled')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy-800/70 dark:text-porcelain/55">{t('tripTools.settlements')}</h3>
            {budget.settlements.length === 0 ? (
              <p className="mt-2 text-sm text-navy-800/70 dark:text-porcelain/55">{t('tripTools.allSettled')}</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {budget.settlements.map((entry) => (
                  <li key={`${entry.fromId}-${entry.toId}`} className="flex items-center gap-2 rounded-control bg-sage-50 px-3 py-2 text-sm dark:bg-sage-500/10">
                    <span className="min-w-0 truncate font-medium">{entry.from}</span>
                    <ArrowRight size={13} aria-hidden="true" className="shrink-0 text-navy-800/70 rtl:rotate-180 dark:text-porcelain/55" />
                    <span className="min-w-0 truncate font-medium">{entry.to}</span>
                    <span className="ms-auto shrink-0 font-semibold">{formatINR(entry.amountINR)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
