import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Save, Trophy, LockKeyhole, Award } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { INTERESTS, BUDGET_TIERS, TRAVEL_STYLES } from '../utils/constants';
import { LANGUAGES } from '../i18n';
import api from '../services/api';
import { computeBadges } from '../utils/badges';
import CatalogueIntro from '../components/common/CatalogueIntro';

export default function Profile() {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuthStore();
  const reducedMotion = useReducedMotion();
  const [form, setForm] = useState({
    name: user?.name || '',
    preferredLanguage: user?.preferredLanguage || 'en',
    travelStyle: user?.travelStyle || 'solo',
    budgetPreference: user?.budgetPreference || 'moderate',
    interests: user?.interests || [],
  });
  const [saving, setSaving] = useState(false);
  const [badges, setBadges] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/trips'), api.get('/saved'), api.get('/destinations', { params: { limit: 100 } })]).then(([tripResponse, savedResponse, destinationResponse]) => {
      setBadges(computeBadges({ trips: tripResponse.data.data || [], saved: savedResponse.data.data || [], destinations: destinationResponse.data.data || [] }));
    }).catch(() => {});
  }, []);

  function toggleInterest(interest) {
    setForm((current) => ({ ...current, interests: current.interests.includes(interest) ? current.interests.filter((item) => item !== interest) : [...current.interests, interest] }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success(t('profile.updated'));
    } catch {
      toast.error(t('profile.updateError'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <CatalogueIntro eyebrow={t('profile.eyebrow')} title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <main className="mt-8">
        <section className="rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04] sm:p-6">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-control bg-navy-950 font-display text-2xl font-semibold text-brass-300 dark:bg-porcelain dark:text-navy-950">{user?.name?.[0]?.toUpperCase() || <Award size={23} />}</span>
            <div className="min-w-0"><h2 className="truncate font-display text-xl font-semibold">{user?.name}</h2><p className="truncate text-sm text-navy-800/55 dark:text-porcelain/55">{user?.email}</p></div>
          </div>
        </section>

        <section className="mt-8">
          <div className="flex items-center gap-2"><Trophy size={19} className="text-brass-700 dark:text-brass-300" /><h2 className="font-display text-2xl font-semibold">{t('profile.achievementsTitle')}</h2></div>
          <p className="mt-2 text-sm text-navy-800/55 dark:text-porcelain/55">{t('profile.achievementsBody')}</p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((badge) => (
              <article key={badge.id} className={`rounded-card border p-4 ${badge.earned ? 'border-brass-400/35 bg-brass-50 dark:bg-brass-500/10' : 'border-black/[0.07] bg-white/50 dark:border-white/10 dark:bg-white/[0.02]'}`}>
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${badge.earned ? 'bg-brass-500 text-navy-950' : 'bg-black/5 text-navy-800/40 dark:bg-white/10 dark:text-porcelain/40'}`}>{badge.earned ? <Trophy size={16} /> : <LockKeyhole size={16} />}</span>
                  <div><p className="text-sm font-semibold">{t(`profile.badges.${badge.id}.label`)}</p><p className="mt-1 text-xs leading-5 text-navy-800/55 dark:text-porcelain/55">{t(`profile.badges.${badge.id}.description`)}</p><p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-sage-700 dark:text-sage-300">{badge.earned ? t('profile.earned') : t('profile.locked')}</p></div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <form onSubmit={handleSave} className="mt-10 space-y-7 rounded-card border border-black/[0.07] bg-white p-5 dark:border-white/10 dark:bg-white/[0.04] sm:p-7">
          <div><h2 className="font-display text-2xl font-semibold">{t('profile.formTitle')}</h2><p className="mt-1 text-sm text-navy-800/55 dark:text-porcelain/55">{t('profile.formSubtitle')}</p></div>
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium">{t('auth.name')}</label>
            <input id="profile-name" required minLength={2} maxLength={80} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="input" autoComplete="name" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label htmlFor="profile-language" className="mb-1.5 block text-sm font-medium">{t('auth.preferredLanguage')}</label><select id="profile-language" value={form.preferredLanguage} onChange={(event) => setForm((current) => ({ ...current, preferredLanguage: event.target.value }))} className="input">{LANGUAGES.map((language) => <option key={language.code} value={language.code}>{language.native}</option>)}</select></div>
            <div><label htmlFor="profile-style" className="mb-1.5 block text-sm font-medium">{t('dashboard.travelStyle')}</label><select id="profile-style" value={form.travelStyle} onChange={(event) => setForm((current) => ({ ...current, travelStyle: event.target.value }))} className="input">{TRAVEL_STYLES.map((style) => <option key={style.value} value={style.value}>{t(`planner.travelStyles.${style.value}`)}</option>)}</select></div>
          </div>
          <fieldset><legend className="mb-2 text-sm font-medium">{t('dashboard.budgetPreference')}</legend><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{BUDGET_TIERS.map((tier) => <button key={tier.value} type="button" aria-pressed={form.budgetPreference === tier.value} onClick={() => setForm((current) => ({ ...current, budgetPreference: tier.value }))} className={`rounded-control border p-3 text-sm font-medium transition-colors ${form.budgetPreference === tier.value ? 'border-navy-950 bg-navy-950 text-white dark:border-porcelain dark:bg-porcelain dark:text-navy-950' : 'border-black/10 hover:border-black/25 dark:border-white/10 dark:hover:border-white/25'}`}>{t(`planner.budgetTiers.${tier.value}.label`)}</button>)}</div></fieldset>
          <fieldset><legend className="mb-2 text-sm font-medium">{t('auth.travelInterests')}</legend><div className="flex flex-wrap gap-2">{INTERESTS.map((interest) => { const active = form.interests.includes(interest); return <button key={interest} type="button" aria-pressed={active} onClick={() => toggleInterest(interest)} className={`rounded-control border px-3 py-2 text-xs font-medium transition-colors ${active ? 'border-sage-600 bg-sage-600 text-white' : 'border-black/10 hover:border-black/25 dark:border-white/10 dark:hover:border-white/25'}`}>{t(`interests.${interest}`)}</button>; })}</div></fieldset>
          <button type="submit" disabled={saving} className="btn-primary"><Save size={15} /> {saving ? t('profile.saving') : t('profile.saveChanges')}</button>
        </form>
      </main>
    </motion.div>
  );
}
