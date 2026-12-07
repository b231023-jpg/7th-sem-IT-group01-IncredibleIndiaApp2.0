import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTranslation } from 'react-i18next';
import { PALETTE } from '../../utils/palette';

/**
 * A small Leaflet + OpenStreetMap map. No API key, no third-party map SDK.
 * The marker is a CSS divIcon so we do not depend on Leaflet's image assets
 * being copied correctly by the bundler.
 */
export default function DestinationMap({ name, state, latitude, longitude }) {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return undefined;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
      attributionControl: true,
    }).setView([latitude, longitude], 9);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    const icon = L.divIcon({
      className: '',
      html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:${PALETTE.gold[500]};border:3px solid ${PALETTE.charcoal[950]};box-shadow:0 2px 8px rgba(0,0,0,.35)"></span>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    const marker = L.marker([latitude, longitude], { icon }).addTo(map);
    marker.bindPopup(`<strong>${escapeHtml(name)}</strong><br/>${escapeHtml(state || '')}`);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [latitude, longitude, name, state]);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  return (
    <section className="card overflow-hidden" aria-labelledby="destination-map-title">
      <div className="p-5 pb-3">
        <h2 id="destination-map-title" className="font-display text-2xl font-semibold">{t('map.destinationMapTitle')}</h2>
        <p className="mt-1 text-xs leading-5 text-charcoal-800/80 dark:text-ivory/80">{t('map.destinationMapNote')}</p>
      </div>
      <div ref={containerRef} className="h-64 w-full" role="img" aria-label={t('map.destinationMapLabel', { name })} />
      <div className="p-4 pt-3">
        <a
          href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=11/${latitude}/${longitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-charcoal-700 underline underline-offset-4 dark:text-gold-300"
        >
          {t('map.openInOsm')}
        </a>
      </div>
    </section>
  );
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));
}
