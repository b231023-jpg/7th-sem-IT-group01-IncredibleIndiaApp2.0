const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const Trip = require('../models/Trip');
const { serializeShare } = require('../utils/shareUrl');
const { computeBudget, round } = require('../services/tripBudget');
const { sanitizeText } = require('../utils/validation');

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

// ------------------------------------------------------- planning tools

const PARTICIPANT_LIMIT = 20;
const EXPENSE_LIMIT = 200;
const PACKING_LIMIT = 100;

// @desc    Balances and settlement suggestions for the group budget splitter
// @route   GET /api/trips/:id/budget
// @access  Private (owner)
const getTripBudget = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  res.json({ success: true, data: computeBudget(trip) });
});

// @desc    Replace the participant list (kept ids survive, removed ones are
//          dropped from expenses)
// @route   PUT /api/trips/:id/participants
// @access  Private (owner)
const setTripParticipants = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  const list = req.body.participants;
  if (!Array.isArray(list)) {
    res.status(400);
    throw new Error('participants must be an array of names');
  }
  if (list.length > PARTICIPANT_LIMIT) {
    res.status(400);
    throw new Error(`A trip can have at most ${PARTICIPANT_LIMIT} participants`);
  }

  const names = list
    .map((entry) => sanitizeText(typeof entry === 'string' ? entry : entry?.name, 60))
    .filter(Boolean);

  const seen = new Set();
  for (const name of names) {
    const key = name.toLowerCase();
    if (seen.has(key)) {
      res.status(400);
      throw new Error('Participant names must be unique');
    }
    seen.add(key);
  }

  // Reuse existing subdocument ids for names that survive, so their expenses
  // keep pointing at the right person.
  const previous = trip.participants || [];
  trip.participants = names.map((name) => {
    const existing = previous.find((participant) => participant.name.toLowerCase() === name.toLowerCase());
    return existing ? { _id: existing._id, name } : { name };
  });

  const ids = new Set(trip.participants.map((participant) => String(participant._id)));
  trip.expenses = (trip.expenses || [])
    .filter((expense) => ids.has(String(expense.paidBy)))
    .map((expense) => {
      expense.sharedWith = (expense.sharedWith || []).filter((id) => ids.has(String(id)));
      return expense;
    });

  await trip.save();
  res.json({ success: true, data: computeBudget(trip) });
});

// @desc    Add a group expense
// @route   POST /api/trips/:id/expenses
// @access  Private (owner)
const addTripExpense = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  if (!trip.participants || trip.participants.length === 0) {
    res.status(400);
    throw new Error('Add at least one participant before adding an expense');
  }
  if ((trip.expenses || []).length >= EXPENSE_LIMIT) {
    res.status(400);
    throw new Error(`A trip can have at most ${EXPENSE_LIMIT} expenses`);
  }

  const description = sanitizeText(req.body.description, 120);
  const amountINR = Number(req.body.amountINR);
  const paidBy = String(req.body.paidBy || '');
  const ids = new Set(trip.participants.map((participant) => String(participant._id)));

  if (description.length < 2) {
    res.status(400);
    throw new Error('Give the expense a short description');
  }
  if (!Number.isFinite(amountINR) || amountINR <= 0 || amountINR > 10000000) {
    res.status(400);
    throw new Error('Enter an amount greater than zero');
  }
  if (!ids.has(paidBy)) {
    res.status(400);
    throw new Error('The payer must be a trip participant');
  }

  const sharedWith = Array.isArray(req.body.sharedWith)
    ? [...new Set(req.body.sharedWith.map((id) => String(id)))]
    : [];
  if (sharedWith.some((id) => !ids.has(id))) {
    res.status(400);
    throw new Error('Shared participants must belong to this trip');
  }

  trip.expenses.push({ description, amountINR: round(amountINR), paidBy, sharedWith });
  await trip.save();
  res.status(201).json({ success: true, data: computeBudget(trip) });
});

// @desc    Remove a group expense
// @route   DELETE /api/trips/:id/expenses/:expenseId
// @access  Private (owner)
const deleteTripExpense = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  const expense = trip.expenses.id(req.params.expenseId);
  if (!expense) {
    res.status(404);
    throw new Error('Expense not found');
  }
  expense.deleteOne();
  await trip.save();
  res.json({ success: true, data: computeBudget(trip) });
});

// @desc    Replace the packing checklist
// @route   PUT /api/trips/:id/packing
// @access  Private (owner)
const setTripPacking = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  const list = req.body.items;
  if (!Array.isArray(list)) {
    res.status(400);
    throw new Error('items must be an array of checklist entries');
  }
  if (list.length > PACKING_LIMIT) {
    res.status(400);
    throw new Error(`A packing list can have at most ${PACKING_LIMIT} items`);
  }

  const seen = new Set();
  const items = [];
  for (const entry of list) {
    const label = sanitizeText(typeof entry === 'string' ? entry : entry?.label, 80);
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ label, checked: Boolean(typeof entry === 'object' && entry?.checked) });
  }

  trip.packingList = items;
  await trip.save();
  res.json({ success: true, data: trip.packingList });
});

// @desc    Persist a new itinerary order (drag and drop)
// @route   PUT /api/trips/:id/itinerary/order
// @access  Private (owner)
const reorderTripItinerary = asyncHandler(async (req, res) => {
  const trip = await findOwnedTrip(req, res);
  const order = req.body.order;
  const current = (trip.itinerary || []).map((day) => Number(day.day));

  if (!Array.isArray(order) || order.length !== current.length) {
    res.status(400);
    throw new Error('order must list every itinerary day exactly once');
  }

  const requested = order.map((value) => Number(value));
  const sortedCurrent = [...current].sort((a, b) => a - b);
  const sortedRequested = [...requested].sort((a, b) => a - b);
  const isPermutation = sortedRequested.every((value, index) => value === sortedCurrent[index]);
  if (!isPermutation) {
    res.status(400);
    throw new Error('order must list every itinerary day exactly once');
  }

  const byDay = new Map(trip.itinerary.map((day) => [Number(day.day), day]));
  trip.itinerary = requested.map((dayNumber, index) => {
    const plan = byDay.get(dayNumber);
    // Keep the array order and the day number in sync (1..n).
    return { ...plan.toObject(), day: index + 1 };
  });

  await trip.save();
  res.json({ success: true, data: trip });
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
  getTripBudget,
  setTripParticipants,
  addTripExpense,
  deleteTripExpense,
  setTripPacking,
  reorderTripItinerary,
};
