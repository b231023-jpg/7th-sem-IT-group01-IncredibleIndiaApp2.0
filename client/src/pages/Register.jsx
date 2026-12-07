import ScrollTitle from '../components/common/ScrollTitle';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import { INTERESTS } from '../utils/constants';
import { LANGUAGES } from '../i18n';

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', preferredLanguage: 'en', interests: [] });

  function toggleInterest(interest) {
    setForm((f) => ({ ...f, interests: f.interests.includes(interest) ? f.interests.filter((i) => i !== interest) : [...f.interests, interest] }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error(t('auth.passwordMismatch'));
      return;
    }
    setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (res.success) {
      toast.success(t('auth.accountCreated'));
      navigate('/dashboard');
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div>
      <p className="eyebrow">{t('auth.registerEyebrow')}</p>
      <ScrollTitle as="h1" className="mt-2 font-display text-3xl font-semibold">{t('auth.register')}</ScrollTitle>
      <p className="mt-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('auth.registerSubtitle')}</p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium">{t('auth.name')}</label>
          <input id="name" autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder={t('auth.namePlaceholder')} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">{t('auth.email')}</label>
          <input id="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder={t('auth.emailPlaceholder')} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">{t('auth.password')}</label>
            <div className="relative">
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input !pe-10" />
              <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute end-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-control text-charcoal-800/80 hover:bg-charcoal-950/5 dark:text-ivory/80 dark:hover:bg-white/5" aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}>
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium">{t('auth.confirmPassword')}</label>
            <input id="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="input" />
          </div>
        </div>

        <div>
          <label htmlFor="lang" className="mb-1.5 block text-sm font-medium">{t('auth.preferredLanguage')}</label>
          <select id="lang" value={form.preferredLanguage} onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })} className="input">
            {LANGUAGES.map((language) => <option key={language.code} value={language.code}>{language.native}</option>)}
          </select>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t('auth.travelInterests')}</legend>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((interest) => {
              const active = form.interests.includes(interest);
              return (
                <button key={interest} type="button" onClick={() => toggleInterest(interest)} aria-pressed={active} className={`rounded-control border px-3 py-2 text-xs font-medium transition-colors ${active ? 'border-gold-500 bg-gold-500 text-charcoal-950' : 'border-stone hover:border-gold-400 dark:border-white/15'}`}>
                  {t(`interests.${interest}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        <button type="submit" disabled={loading} className="btn-primary w-full"><UserPlus size={16} /> {loading ? t('common.loading') : t('auth.register')}</button>
      </form>

      <p className="mt-7 border-t border-stone pt-6 text-center text-sm text-charcoal-800/80 dark:border-white/10 dark:text-ivory/80">
        {t('auth.hasAccount')}{' '}
        <Link to="/login" className="font-semibold text-charcoal-700 hover:underline dark:text-sage-200">{t('auth.login')}</Link>
      </p>
    </div>
  );
}
