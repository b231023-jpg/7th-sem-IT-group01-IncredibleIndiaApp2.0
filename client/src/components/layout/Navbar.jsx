import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  const { pathname } = useLocation();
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
        ? 'text-warm-charcoal dark:text-ivory'
        : 'text-warm-charcoal/80 hover:text-warm-charcoal dark:text-ivory/80 dark:hover:text-ivory'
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
      className="site-navbar sticky top-0 z-40 border-b border-stone bg-white text-warm-charcoal shadow-sm dark:border-stone/15 dark:bg-warm-charcoal dark:text-ivory"
    >
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-lg font-semibold text-warm-charcoal transition-colors dark:text-ivory"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-warm-charcoal">
            <Compass size={18} />
          </span>
          Incredible <span className="text-warm-charcoal dark:text-gold-300">India</span>
        </Link>

        <div className="hidden items-center gap-5 lg:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass} end={link.to === '/'}>
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-gold-500" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <AccessibilityMenu />
          <LanguageSelector compact />
          <ThemeToggle />
          {!token ? (
            <Link to="/login" className="btn-accent ms-2 border border-gold-500 !py-2 text-warm-charcoal">
              {t('nav.login')}
            </Link>
          ) : (
            <div className="relative ms-2">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-stone py-1.5 ps-1.5 pe-3 text-warm-charcoal transition-colors hover:bg-ivory dark:border-white/20 dark:text-ivory dark:hover:bg-white/10"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-500 text-sm font-semibold text-warm-charcoal ring-1 ring-warm-charcoal/25">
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
                    className="absolute end-0 mt-2 w-52 rounded-card border border-stone bg-white p-1 text-warm-charcoal shadow-sm dark:border-stone/15 dark:bg-warm-charcoal dark:text-ivory"
                    onMouseLeave={() => setProfileOpen(false)}
                  >
                    <ProfileLink to="/dashboard" current={pathname} icon={LayoutDashboard} label={t('nav.dashboard')} onClick={() => setProfileOpen(false)} />
                    <ProfileLink to="/my-trips" current={pathname} icon={MapPin} label={t('nav.myTrips')} onClick={() => setProfileOpen(false)} />
                    <ProfileLink to="/my-bookings" current={pathname} icon={Ticket} label={t('nav.myBookings')} onClick={() => setProfileOpen(false)} />
                    <ProfileLink to="/saved" current={pathname} icon={Bookmark} label={t('nav.saved')} onClick={() => setProfileOpen(false)} />
                    <ProfileLink to="/profile" current={pathname} icon={User} label={t('nav.profile')} onClick={() => setProfileOpen(false)} />
                    {(user?.role === 'admin') && (
                      <ProfileLink to="/admin" current={pathname} icon={LayoutDashboard} label="Admin" onClick={() => setProfileOpen(false)} />
                    )}
                    {(user?.role === 'provider') && (
                      <ProfileLink to="/provider" current={pathname} icon={LayoutDashboard} label="Provider" onClick={() => setProfileOpen(false)} />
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
          className="text-warm-charcoal transition-colors dark:text-ivory lg:hidden"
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
            className="overflow-hidden border-t border-stone bg-white text-warm-charcoal dark:border-stone/15 dark:bg-warm-charcoal dark:text-ivory lg:hidden"
          >
            <div className="flex flex-col gap-1 px-4 pb-4">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `relative rounded-control px-3 py-2.5 text-sm font-medium hover:bg-ivory dark:hover:bg-white/10 ${
                      isActive
                        ? "bg-ivory font-semibold before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-gold-500 before:content-[''] dark:bg-white/10"
                        : ''
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="my-2 flex items-center justify-between border-t border-stone pt-3 dark:border-stone/15">
                <LanguageSelector />
                <div className="flex items-center gap-2">
                  <AccessibilityMenu />
                  <ThemeToggle />
                </div>
              </div>
              {!token ? (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-accent mt-2 w-full">
                  {t('nav.login')}
                </Link>
              ) : (
                <>
                  <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={({ isActive }) => `relative rounded-control px-3 py-2.5 text-sm hover:bg-ivory dark:hover:bg-white/10 ${isActive ? "bg-ivory font-semibold before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-gold-500 before:content-[''] dark:bg-white/10" : ''}`}>
                    {t('nav.dashboard')}
                  </NavLink>
                  <NavLink to="/my-trips" onClick={() => setMobileOpen(false)} className={({ isActive }) => `relative rounded-control px-3 py-2.5 text-sm hover:bg-ivory dark:hover:bg-white/10 ${isActive ? "bg-ivory font-semibold before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-gold-500 before:content-[''] dark:bg-white/10" : ''}`}>
                    {t('nav.myTrips')}
                  </NavLink>
                  <NavLink to="/my-bookings" onClick={() => setMobileOpen(false)} className={({ isActive }) => `relative rounded-control px-3 py-2.5 text-sm hover:bg-ivory dark:hover:bg-white/10 ${isActive ? "bg-ivory font-semibold before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-gold-500 before:content-[''] dark:bg-white/10" : ''}`}>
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

function ProfileLink({ to, icon: Icon, label, onClick, current }) {
  const selected = current === to;
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-current={selected ? 'page' : undefined}
      className={`relative flex items-center gap-2 rounded-control px-3 py-2 text-sm hover:bg-ivory dark:hover:bg-white/10 ${
        selected ? 'bg-ivory font-semibold dark:bg-white/10' : ''
      }`}
    >
      {selected && <span className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-gold-500" aria-hidden="true" />}
      <Icon size={15} /> {label}
    </Link>
  );
}
