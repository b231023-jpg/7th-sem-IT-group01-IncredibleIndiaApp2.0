import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass, MapPin } from 'lucide-react';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-24 border-t border-black/10 dark:border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-800 text-brass-400 dark:bg-brass-500 dark:text-navy-900">
                <Compass size={16} />
              </span>
              Incredible <span className="text-brass-700">India</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-navy-900/65 dark:text-porcelain/60">
              Discover better. Travel smarter. Support local. An AI-powered tourism ecosystem built for India's
              hidden destinations and local communities.
            </p>
          </div>
          <FooterColumn
            title="Explore"
            links={[
              { to: '/explore', label: 'Destinations' },
              { to: '/hotels', label: 'Hotels' },
              { to: '/experiences', label: 'Experiences' },
              { to: '/events', label: t('nav.events') },
              { to: '/sustainability', label: 'Sustainable Tourism' },
            ]}
          />
          <FooterColumn
            title="Company"
            links={[
              { to: '/about', label: 'About' },
              { to: '/businesses', label: 'Local Businesses' },
              { to: '/safety', label: 'Travel Safety' },
              { to: '/contact', label: 'Contact' },
            ]}
          />
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-black/10 pt-6 text-sm text-navy-900/65 dark:border-white/10 dark:text-porcelain/50 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Incredible India.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} /> Jaipur, Rajasthan
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-navy-900 dark:text-white">{title}</h4>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="text-sm text-navy-900/65 hover:text-brass-700 dark:text-porcelain/60 dark:hover:text-brass-300">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
