const asyncHandler = require('express-async-handler');
const QRCode = require('qrcode');
const Trip = require('../models/Trip');
const { buildShareUrl } = require('../utils/shareUrl');

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{20,128}$/;

// Fields that are safe to expose on a public, read-only share page.
function toPublicTrip(trip) {
  return {
    id: trip._id,
    title: trip.title,
    destinationName: trip.destinationName,
    startDate: trip.startDate,
    endDate: trip.endDate,
    travelers: trip.travelers,
    budgetTier: trip.budgetTier,
    estimatedTotalCostINR: trip.estimatedTotalCostINR,
    interests: trip.interests,
    travelStyle: trip.travelStyle,
    itinerary: trip.itinerary,
    status: trip.status,
    safetyNotes: trip.safetyNotes,
    createdAt: trip.createdAt,
    sharedAt: trip.shareUpdatedAt,
  };
}

function canViewSharedTrip(trip, user) {
  if (trip.shareVisibility === 'link') return true;
  if (!user) return false;
  const isOwner = String(trip.user) === String(user._id);
  return isOwner || user.role === 'admin';
}

async function findSharedTrip(token) {
  if (!TOKEN_PATTERN.test(token || '')) return null;
  return Trip.findOne({ shareToken: token, shareEnabled: true }).select(
    'user title destinationName startDate endDate travelers budgetTier estimatedTotalCostINR interests travelStyle itinerary status safetyNotes createdAt shareVisibility shareUpdatedAt'
  );
}

// @desc    View a trip through its share token (no login required for link sharing)
// @route   GET /api/shared/trips/:token
// @access  Public (private shares require the owner or an admin)
const getSharedTrip = asyncHandler(async (req, res) => {
  const trip = await findSharedTrip(req.params.token);
  if (!trip || !canViewSharedTrip(trip, req.user)) {
    // Deliberately generic: do not reveal whether a token exists when the
    // trip is private, disabled or has been revoked.
    res.status(404);
    throw new Error('This shared trip is unavailable or the link has been revoked');
  }

  res.json({
    success: true,
    data: {
      trip: toPublicTrip(trip),
      sharing: {
        visibility: trip.shareVisibility,
        sharedAt: trip.shareUpdatedAt,
      },
    },
  });
});

// @desc    Download a QR code that opens the trip's share link
// @route   GET /api/shared/trips/:token/qr.png
// @access  Public (private shares require the owner or an admin)
const getSharedTripQr = asyncHandler(async (req, res) => {
  const trip = await findSharedTrip(req.params.token);
  if (!trip || !canViewSharedTrip(trip, req.user)) {
    res.status(404);
    throw new Error('This shared trip is unavailable or the link has been revoked');
  }

  const requestedSize = Number.parseInt(req.query.size, 10);
  const size = Number.isFinite(requestedSize)
    ? Math.min(1024, Math.max(128, requestedSize))
    : 512;

  const png = await QRCode.toBuffer(buildShareUrl(req, trip.shareToken || req.params.token), {
    type: 'png',
    width: size,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: '#29362fff', light: '#ffffffff' },
  });

  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Content-Disposition', 'inline; filename="trip-qr.png"');
  res.setHeader('Cache-Control', 'no-store');
  res.send(png);
});

module.exports = { getSharedTrip, getSharedTripQr, toPublicTrip };
