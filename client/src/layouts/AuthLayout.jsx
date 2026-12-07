import { Link, Outlet } from 'react-router-dom';
import { Compass, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ThemeToggle from '../components/common/ThemeToggle';
import Scene from '../components/visuals/Scene';
import { HERO_BACKDROPS } from '../utils/imageData';

export default function AuthLayout() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-porcelain dark:bg-navy-950 lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-mist lg:block">
        <Scene scene="lakePalace" image={HERO_BACKDROPS[2]} className="h-full min-h-screen w-full" kenBurns={false}>
          {/* Porcelain veil keeps the auth panel light instead of a second
              full-height navy block. */}
          <div className="absolute inset-0 bg-mist/[0.96] dark:bg-navy-950/[0.88]" />
          <div className="relative z-10 flex h-full min-h-screen flex-col justify-between p-12 text-navy-950 dark:text-porcelain">
            <Link to="/" className="flex w-fit items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-control bg-brass-500 text-navy-950">
                <Compass size={21} aria-hidden="true" />
              </span>
              <span className="font-display text-2xl font-semibold">{t('common.appName')}</span>
            </Link>
            <div className="max-w-lg">
              <span className="block h-px w-16 bg-brass-600" aria-hidden="true" />
              <p className="eyebrow mt-6">{t('auth.layoutEyebrow')}</p>
              <p className="mt-5 font-display text-5xl font-semibold leading-[1.02]">{t('auth.layoutTitle')}</p>
              <p className="mt-5 max-w-md text-base leading-7 text-navy-800/75 dark:text-porcelain/80">{t('auth.layoutBody')}</p>
              <p className="mt-10 flex items-center gap-2 text-sm text-navy-800/60 dark:text-porcelain/80"><MapPin size={15} aria-hidden="true" /> Jaipur, Rajasthan</p>
            </div>
          </div>
        </Scene>
      </aside>

      <main className="relative flex min-h-screen items-center justify-center px-4 py-16 sm:px-8">
        <div className="absolute end-5 top-5"><ThemeToggle /></div>
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex w-fit items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-control bg-navy-950 text-brass-300"><Compass size={19} aria-hidden="true" /></span>
            <span className="font-display text-xl font-semibold">{t('common.appName')}</span>
          </Link>
          <div className="rounded-card border border-mist bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-8">
            <Outlet />
          </div>
          <p className="mt-6 text-center text-xs leading-5 text-navy-800/70 dark:text-porcelain/80">{t('auth.layoutFooter')}</p>
        </div>
      </main>
    </div>
  );
}
