const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const Trip = require('../models/Trip');
const { serializeShare } = require('../utils/shareUrl');

// Only these fields may be written from client requests. Everything else
// (owner, share token, share flags, timestamps) is server-controlled.
const TRIP_WRITABLE_FIELDS = [
  'destination',
  'destinationName',
  'title',
  'startDate',
  'endDate',
  'travelers',
  'budgetTier',
  'estimatedTotalCostINR',
  'interests',
  'travelStyle',
  'itinerary',
  'status',
  'safetyNotes',
];

function pickTripFields(body = {}) {
  return TRIP_WRITABLE_FIELDS.reduce((picked, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) picked[field] = body[field];
    return picked;
  }, {});
}

function newShareToken() {
  return crypto.randomBytes(24).toString('base64url');
}

async function findOwnedTrip(req, res) {
  const trip = await Trip.findById(req.params.id);
  if (!trip) {
    res.status(404);
    throw new Error('Trip not found');
  }
  if (trip.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to access this trip');
  }
  return trip;
}

// @desc    Create/save a trip
// @route   POST /api/trips
// @access  Private
const createTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.create({ ...pickTripFields(req.body), user: req.user._id });
  res.status(201).json({ success: true, data: trip });
});

// @desc    Get logged-in user's trips
// @route   GET /api/trips
// @access  Private
const getMyTrips = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = { user: req.user._id };
  if (status) query.status = status;
  const trips = await Trip.find(query).sort({ createdAt: -1 });
  res.json({ success: true, count: trips.length, data: trips });
});

// @desc    Get a single trip
// @route   GET /api/trips/:id
// @access  Private
const getTripById = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  res.json({ success: true, data: trip });
});

// @desc    Update a trip (e.g. status, regenerate)
// @route   PUT /api/trips/:id
// @access  Private
const updateTrip = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  Object.assign(trip, pickTripFields(req.body));
  await trip.save();
  res.json({ success: true, data: trip });
});

// @desc    Delete a trip
// @route   DELETE /api/trips/:id
// @access  Private
const deleteTrip = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  await trip.deleteOne();
  res.json({ success: true, message: 'Trip deleted' });
});

// @desc    Get the current share settings for a trip
// @route   GET /api/trips/:id/share
// @access  Private (owner)
const getTripShare = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  res.json({ success: true, data: serializeShare(trip, req) });
});

// @desc    Enable/disable sharing or change who can open the link
// @route   PUT /api/trips/:id/share
// @access  Private (owner)
const updateTripShare = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  const { enabled, visibility, regenerate } = req.body || {};

  if (visibility !== undefined && !['private', 'link'].includes(visibility)) {
    res.status(400);
    throw new Error('Visibility must be either "private" or "link"');
  }

  if (enabled === false) {
    trip.shareEnabled = false;
    trip.shareVisibility = 'private';
    trip.shareToken = undefined;
  } else {
    if (enabled === true) trip.shareEnabled = true;
    if (visibility) trip.shareVisibility = visibility;
    if (regenerate === true) trip.shareToken = newShareToken();
    // First-time enable always gets a token.
    if (trip.shareEnabled && !trip.shareToken) trip.shareToken = newShareToken();
  }

  trip.shareUpdatedAt = new Date();
  await trip.save();
  res.json({ success: true, data: serializeShare(trip, req) });
});

// @desc    Rotate the share token (revokes the previous link and QR code)
// @route   POST /api/trips/:id/share/regenerate
// @access  Private (owner)
const regenerateTripShare = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  trip.shareEnabled = true;
  trip.shareToken = newShareToken();
  trip.shareUpdatedAt = new Date();
  await trip.save();
  res.json({ success: true, data: serializeShare(trip, req) });
});

module.exports = {
  createTrip,
  getMyTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  getTripShare,
  updateTripShare,
  regenerateTripShare,
};
