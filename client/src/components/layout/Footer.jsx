import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass, MapPin } from 'lucide-react';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-24 bg-navy-950 text-porcelain">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold text-porcelain">
              <span className="flex h-8 w-8 items-center justify-center rounded-control bg-brass-500 text-navy-950">
                <Compass size={16} />
              </span>
              Incredible <span className="text-brass-300">India</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-porcelain/85">
              Discover better. Travel smarter. Support local. An AI-powered tourism ecosystem built for India's
              hidden destinations and local communities.
            </p>
            <span className="mt-5 block h-px w-16 bg-brass-500/70" aria-hidden="true" />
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
              { to: '/community', label: 'Community' },
              { to: '/businesses', label: 'Local Businesses' },
              { to: '/safety', label: 'Travel Safety' },
              { to: '/contact', label: 'Contact' },
            ]}
          />
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-sm text-porcelain/80 sm:flex-row sm:items-center">
          <div>
            <p>&copy; {new Date().getFullYear()} Incredible India.</p>
            <p className="mt-1 text-xs text-porcelain/70">
              Built on the open-source YatraMitra AI project (MIT licence).
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-brass-300" /> Jaipur, Rajasthan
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
      <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-brass-300">{title}</h4>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="text-sm text-porcelain/85 transition-colors hover:text-porcelain">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
