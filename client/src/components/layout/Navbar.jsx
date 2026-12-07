import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Compass, LayoutDashboard, MapPin, Bookmark, User, LogOut, Ticket } from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import LanguageSelector from '../common/LanguageSelector';
import AccessibilityMenu from '../common/AccessibilityMenu';
import useAuthStore from '../../store/authStore';

export default function Navbar() {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, token, logout } = useAuthStore();
  const navigate = useNavigate();
  const headerRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const nav = headerRef.current?.querySelector('nav');
      const headerHeight = nav?.offsetHeight || headerRef.current?.offsetHeight || 72;
      document.documentElement.style.setProperty('--navbar-height', `${headerHeight}px`);
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', update);
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    `relative px-1 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'text-brass-300'
        : 'text-porcelain/80 hover:text-porcelain'
    }`;

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/explore', label: t('nav.explore') },
    { to: '/packages', label: t('nav.packages') },
    { to: '/planner', label: t('nav.planner') },
    { to: '/experiences', label: t('nav.experiences') },
    { to: '/events', label: t('nav.events') },
    { to: '/hotels', label: t('nav.hotels') },
    { to: '/community', label: t('nav.community') },
  ];

  async function handleLogout() {
    await logout();
    setProfileOpen(false);
    navigate('/');
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-white/10 bg-navy-950 text-porcelain shadow-sm"
    >
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-lg font-semibold text-porcelain transition-colors"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-800 text-brass-400 dark:bg-brass-500 dark:text-navy-900">
            <Compass size={18} />
          </span>
          Incredible <span className="text-brass-300">India</span>
        </Link>

        <div className="hidden items-center gap-5 lg:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass} end={link.to === '/'}>
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-brass-500" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <AccessibilityMenu overHero />
          <LanguageSelector overHero compact />
          <ThemeToggle overHero />
          {!token ? (
            <Link to="/login" className="btn-on-dark ms-2 !py-2">
              {t('nav.login')}
            </Link>
          ) : (
            <div className="relative ms-2">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-white/30 py-1.5 ps-1.5 pe-3 text-white transition-colors hover:bg-white/10"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brass-500 text-sm font-semibold text-navy-900">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </span>
                <span className="text-sm font-medium">{user?.name?.split(' ')[0]}</span>
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="glass absolute end-0 mt-2 w-52 rounded-card p-1"
                    onMouseLeave={() => setProfileOpen(false)}
                  >
                    <ProfileLink to="/dashboard" icon={LayoutDashboard} label={t('nav.dashboard')} onClick={() => setProfileOpen(false)} />
                    <ProfileLink to="/my-trips" icon={MapPin} label={t('nav.myTrips')} onClick={() => setProfileOpen(false)} />
                    <ProfileLink to="/my-bookings" icon={Ticket} label={t('nav.myBookings')} onClick={() => setProfileOpen(false)} />
                    <ProfileLink to="/saved" icon={Bookmark} label={t('nav.saved')} onClick={() => setProfileOpen(false)} />
                    <ProfileLink to="/profile" icon={User} label={t('nav.profile')} onClick={() => setProfileOpen(false)} />
                    {(user?.role === 'admin') && (
                      <ProfileLink to="/admin" icon={LayoutDashboard} label="Admin" onClick={() => setProfileOpen(false)} />
                    )}
                    {(user?.role === 'provider') && (
                      <ProfileLink to="/provider" icon={LayoutDashboard} label="Provider" onClick={() => setProfileOpen(false)} />
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-start text-sm text-danger-700 hover:bg-danger-500/10"
                    >
                      <LogOut size={15} /> {t('nav.logout')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <button
          type="button"
          className="text-porcelain transition-colors lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden bg-navy-900 text-porcelain lg:hidden"
          >
            <div className="flex flex-col gap-1 px-4 pb-4">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-control px-3 py-2.5 text-sm font-medium hover:bg-white/10"
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="my-2 flex items-center justify-between border-t border-white/10 pt-3">
                <LanguageSelector overHero />
                <div className="flex items-center gap-2">
                  <AccessibilityMenu overHero />
                  <ThemeToggle overHero />
                </div>
              </div>
              {!token ? (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary mt-2 w-full">
                  {t('nav.login')}
                </Link>
              ) : (
                <>
                  <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2.5 text-sm hover:bg-white/10">
                    {t('nav.dashboard')}
                  </NavLink>
                  <NavLink to="/my-trips" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2.5 text-sm hover:bg-white/10">
                    {t('nav.myTrips')}
                  </NavLink>
                  <NavLink to="/my-bookings" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2.5 text-sm hover:bg-white/10">
                    {t('nav.myBookings')}
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                    className="rounded-control px-3 py-2.5 text-start text-sm text-danger-700 hover:bg-danger-500/10"
                  >
                    {t('nav.logout')}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function ProfileLink({ to, icon: Icon, label, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2 rounded-control px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10"
    >
      <Icon size={15} /> {label}
    </Link>
  );
}
