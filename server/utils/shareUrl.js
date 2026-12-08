/**
 * Build absolute, browser-facing URLs for a trip share token.
 *
 * The share URL points at the React app (not the API), because that is what
 * a QR code should open. SHARE_BASE_URL takes priority when the public app
 * URL differs from CLIENT_URL (for example a CDN or custom domain).
 */
function getClientBaseUrl(req) {
  const configured = process.env.SHARE_BASE_URL || process.env.CLIENT_URL;
  if (configured) {
    return configured.split(',')[0].trim().replace(/\/+$/, '');
  }
  if (req) {
    const origin = req.get('origin');
    if (origin) return origin.replace(/\/+$/, '');
  }
  return 'http://localhost:5173';
}

function buildShareUrl(req, token) {
  return `${getClientBaseUrl(req)}/shared/trip/${encodeURIComponent(token)}`;
}

function buildQrPath(token) {
  return `/shared/trips/${encodeURIComponent(token)}/qr.png`;
}

function serializeShare(trip, req) {
  const enabled = Boolean(trip.shareEnabled && trip.shareToken);
  return {
    enabled,
    visibility: trip.shareVisibility || 'private',
    token: enabled ? trip.shareToken : null,
    shareUrl: enabled ? buildShareUrl(req, trip.shareToken) : null,
    qrPath: enabled ? buildQrPath(trip.shareToken) : null,
    updatedAt: trip.shareUpdatedAt || null,
  };
}

module.exports = { getClientBaseUrl, buildShareUrl, buildQrPath, serializeShare };
