import ScrollTitle from '../components/common/ScrollTitle';
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    const res = await login(form.email, form.password);
    setLoading(false);
    if (res.success) {
      toast.success(t('auth.welcomeBack', { name: res.user.name.split(' ')[0] }));
      navigate(location.state?.from || '/dashboard');
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div>
      <p className="eyebrow">{t('auth.loginEyebrow')}</p>
      <ScrollTitle as="h1" className="mt-2 font-display text-3xl font-semibold">{t('auth.login')}</ScrollTitle>
      <p className="mt-2 text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{t('auth.loginSubtitle')}</p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">{t('auth.email')}</label>
          <input id="email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder={t('auth.emailPlaceholder')} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium">{t('auth.password')}</label>
          <div className="relative">
            <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input !pe-11" />
            <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute end-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-control text-charcoal-800/80 hover:bg-charcoal-950/5 dark:text-ivory/80 dark:hover:bg-white/5" aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}>
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-medium text-charcoal-700 hover:underline dark:text-sage-200">{t('auth.forgotPassword')}</Link>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full"><LogIn size={16} /> {loading ? t('common.loading') : t('auth.login')}</button>
      </form>

      <p className="mt-7 border-t border-stone pt-6 text-center text-sm text-charcoal-800/80 dark:border-white/10 dark:text-ivory/80">
        {t('auth.noAccount')}{' '}
        <Link to="/register" className="font-semibold text-charcoal-700 hover:underline dark:text-sage-200">{t('auth.register')}</Link>
      </p>
    </div>
  );
}
