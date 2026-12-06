import { NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, MapPin, Bookmark, User, Ticket } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import AIChatWidget from '../components/ai/AIChatWidget';

const links = [
  { to: '/dashboard', labelKey: 'dashboard.navOverview', icon: LayoutDashboard, end: true },
  { to: '/my-trips', labelKey: 'nav.myTrips', icon: MapPin },
  { to: '/my-bookings', labelKey: 'nav.myBookings', icon: Ticket },
  { to: '/saved', labelKey: 'nav.saved', icon: Bookmark },
  { to: '/profile', labelKey: 'nav.profile', icon: User },
];

export default function DashboardLayout() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-7 px-4 py-8 sm:px-6 lg:px-8">
        <aside className="hidden w-60 shrink-0 md:block">
          <nav className="sticky top-24 space-y-1 rounded-card bg-navy-950 p-2 text-porcelain shadow-sm" aria-label={t('dashboard.accountNav')}>
            {links.map(({ to, labelKey, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-2.5 rounded-control px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-porcelain text-navy-950' : 'text-porcelain/75 hover:bg-white/10 hover:text-porcelain'}`}>
                <Icon size={16} /> {t(labelKey)}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">
          <nav className="mb-7 flex gap-2 overflow-x-auto border-b border-mist pb-4 md:hidden" aria-label={t('dashboard.accountNav')}>
            {links.map(({ to, labelKey, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `inline-flex shrink-0 items-center gap-2 rounded-control px-3 py-2 text-sm font-medium ${isActive ? 'bg-navy-950 text-porcelain dark:bg-porcelain dark:text-navy-950' : 'border border-mist bg-white text-navy-800/70 dark:border-white/10 dark:bg-white/[0.04] dark:text-porcelain/70'}`}>
                <Icon size={15} /> {t(labelKey)}
              </NavLink>
            ))}
          </nav>
          <Outlet />
        </main>
      </div>
      <AIChatWidget />
    </div>
  );
}
