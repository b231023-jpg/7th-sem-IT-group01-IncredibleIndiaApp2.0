const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Package = require('../models/Package');
const Business = require('../models/Business');
const GuideAvailability = require('../models/GuideAvailability');
const { isPaymentConfigured, createOrder, verifySignature } = require('../services/paymentService');

const ACTIVE_GUIDE_STATUSES = ['requested', 'accepted'];

function parseTravelDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const raw = value.trim();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T00:00:00.000Z`)
    : new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function todayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function isPastDate(date) {
  return date.getTime() < todayUtc().getTime();
}

// Listing ownership is resolved from the database instead of a populated
// `owner` field, so booking payloads never have to expose the provider's id.
async function userOwnsBusiness(user, businessId) {
  if (!user || !businessId) return false;
  const owned = await Business.exists({ _id: businessId, owner: user._id });
  return Boolean(owned);
}

function pushHistory(booking, status, userId, note = '') {
  booking.statusHistory.push({ status, by: userId || undefined, note });
}

// @desc    Create a package booking or guide request
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
  const { type, packageId, businessId, travelers, travelDate, contactNote } = req.body;

  if (!['package', 'guide'].includes(type)) {
    res.status(400);
    throw new Error('type must be "package" or "guide"');
  }

  const travelerCount = Number(travelers);
  if (!Number.isInteger(travelerCount) || travelerCount < 1 || travelerCount > 30) {
    res.status(400);
    throw new Error('travelers must be a whole number between 1 and 30');
  }

  const date = parseTravelDate(travelDate);
  if (!date) {
    res.status(400);
    throw new Error('A valid travelDate is required');
  }
  if (isPastDate(date)) {
    res.status(400);
    throw new Error('travelDate cannot be in the past');
  }

  const note = typeof contactNote === 'string' ? contactNote.trim().slice(0, 1000) : '';

  if (type === 'package') {
    if (!mongoose.isValidObjectId(packageId)) {
      res.status(400);
      throw new Error('A valid packageId is required');
    }

    const pkg = await Package.findOne({ _id: packageId, active: true });
    if (!pkg) {
      res.status(404);
      throw new Error('Package not found or not available');
    }

    const duplicate = await Booking.findOne({
      user: req.user._id,
      type: 'package',
      package: pkg._id,
      travelDate: date,
      status: { $in: ['pending', 'confirmed'] },
    });
    if (duplicate) {
      res.status(409);
      throw new Error('You already have an active booking for this package on that date');
    }

    // The client never supplies the amount: it is derived from the package
    // record at the moment the booking is created.
    const amountINR = Math.round(pkg.priceINR * travelerCount);
    const booking = await Booking.create({
      user: req.user._id,
      type: 'package',
      package: pkg._id,
      itemName: pkg.title,
      travelers: travelerCount,
      travelDate: date,
      amountINR,
      status: 'pending',
      contactNote: note,
      payment: { status: isPaymentConfigured() ? 'created' : 'not_configured' },
      statusHistory: [{ status: 'pending', by: req.user._id }],
    });

    res.status(201).json({
      success: true,
      paymentConfigured: isPaymentConfigured(),
      data: booking,
    });
    return;
  }

  if (!mongoose.isValidObjectId(businessId)) {
    res.status(400);
    throw new Error('A valid businessId is required');
  }

  const business = await Business.findOne({ _id: businessId, type: 'guide', status: 'approved' });
  if (!business) {
    res.status(404);
    throw new Error('Guide not found or not available');
  }

  if (business.owner?.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot request a booking for your own listing');
  }

  const blocked = await GuideAvailability.findOne({
    business: business._id,
    dateKey: dateKey(date),
    status: 'unavailable',
  });
  if (blocked) {
    res.status(409);
    throw new Error('The guide is not available on that date');
  }

  const existingGuideBooking = await Booking.findOne({
    business: business._id,
    type: 'guide',
    travelDate: date,
    status: { $in: ACTIVE_GUIDE_STATUSES },
  });
  if (existingGuideBooking) {
    res.status(409);
    throw new Error('The guide already has a request for that date');
  }

  const amountINR = Math.round((business.guideFeeINR || 0) * travelerCount);
  const booking = await Booking.create({
    user: req.user._id,
    type: 'guide',
    business: business._id,
    itemName: business.name,
    travelers: travelerCount,
    travelDate: date,
    amountINR,
    status: 'requested',
    contactNote: note,
    payment: { status: amountINR > 0 && isPaymentConfigured() ? 'created' : 'not_configured' },
    statusHistory: [{ status: 'requested', by: req.user._id }],
  });

  res.status(201).json({
    success: true,
    paymentConfigured: false,
    data: booking,
  });
});

// @desc    The signed-in traveller's booking history
// @route   GET /api/bookings/mine
// @access  Private
const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('package', 'title slug durationDays priceINR images')
    .populate('business', 'name type destinationName contact guideFeeINR')
    .sort({ travelDate: -1, createdAt: -1 });
  res.json({ success: true, count: bookings.length, data: bookings });
});

// @desc    Guide booking requests for the signed-in provider (admin sees all)
// @route   GET /api/bookings/provider
// @access  Private (provider/admin)
const getProviderBookings = asyncHandler(async (req, res) => {
  let businessIds;
  if (req.user.role !== 'admin') {
    const owned = await Business.find({ owner: req.user._id }).select('_id');
    businessIds = owned.map((business) => business._id);
  }

  const query = { type: 'guide' };
  if (businessIds) query.business = { $in: businessIds };

  const bookings = await Booking.find(query)
    .populate('business', 'name type destinationName contact guideFeeINR')
    .populate('user', 'name email preferredLanguage')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: bookings.length, data: bookings });
});

// @desc    A single booking, visible to its traveller, the owning provider or an admin
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('package', 'title slug durationDays priceINR images')
    .populate('business', 'name type destinationName contact guideFeeINR');
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isOwner = booking.user.toString() === req.user._id.toString();
  const isProvider = booking.business
    ? await userOwnsBusiness(req.user, booking.business._id)
    : false;
  if (!isOwner && !isProvider && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this booking');
  }

  res.json({ success: true, data: booking });
});

// @desc    Move a booking through its allowed status workflow
// @route   PATCH /api/bookings/:id/status
// @access  Private
const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id).populate('business', 'name');
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isOwner = booking.user.toString() === req.user._id.toString();
  const isProvider = booking.business
    ? await userOwnsBusiness(req.user, booking.business._id)
    : false;
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isProvider && !isAdmin) {
    res.status(403);
    throw new Error('Not authorized to update this booking');
  }

  const allowed = [];
  if (booking.type === 'package') {
    if (booking.status === 'pending' && (isOwner || isAdmin)) allowed.push('cancelled');
    if (booking.status === 'confirmed' && (isOwner || isAdmin)) allowed.push('cancelled');
  } else {
    if (booking.status === 'requested') {
      if (isProvider || isAdmin) allowed.push('accepted', 'declined');
      if (isOwner || isAdmin) allowed.push('cancelled');
    }
    if (booking.status === 'accepted') {
      if (isProvider || isAdmin) allowed.push('completed');
      if (isOwner || isAdmin) allowed.push('cancelled');
    }
  }

  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error(`Cannot change a ${booking.status} booking to ${status}`);
  }

  booking.status = status;
  pushHistory(booking, status, req.user._id);

  // Accepting a guide request reserves that calendar date for the provider.
  if (booking.type === 'guide' && status === 'accepted' && booking.business) {
    await GuideAvailability.findOneAndUpdate(
      { business: booking.business._id, dateKey: dateKey(booking.travelDate) },
      { $set: { status: 'unavailable', updatedBy: req.user._id, note: 'Reserved by an accepted booking' } },
      { upsert: true, new: true }
    );
  }

  await booking.save();
  res.json({ success: true, data: booking });
});

// @desc    Create a Razorpay order for a pending package booking
// @route   POST /api/bookings/:id/payment-order
// @access  Private (booking owner)
const createBookingPaymentOrder = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to pay for this booking');
  }
  if (booking.type !== 'package') {
    res.status(400);
    throw new Error('Online payment is only available for package bookings');
  }
  if (booking.status !== 'pending') {
    res.status(400);
    throw new Error('Only pending bookings can be paid');
  }
  if (!booking.amountINR || booking.amountINR <= 0) {
    res.status(400);
    throw new Error('This booking has no payable amount');
  }
  if (!isPaymentConfigured()) {
    res.status(501);
    throw new Error(
      'Payments are not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env, then restart the server. Your booking remains pending.'
    );
  }
  if (booking.payment?.status === 'paid') {
    res.status(400);
    throw new Error('This booking is already paid');
  }

  const order = await createOrder({
    amountINR: booking.amountINR,
    receipt: `bk_${String(booking._id).slice(-16)}_${Date.now().toString().slice(-8)}`,
    notes: { bookingId: String(booking._id), userId: String(req.user._id) },
  });

  booking.payment = {
    provider: 'razorpay',
    orderId: order.id,
    status: 'created',
  };
  await booking.save();

  res.status(201).json({
    success: true,
    data: {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      bookingId: booking._id,
    },
  });
});

// @desc    Verify a Razorpay signature and confirm the booking only when valid
// @route   POST /api/bookings/:id/verify-payment
// @access  Private (booking owner)
const verifyBookingPayment = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to verify this booking');
  }
  if (booking.type !== 'package') {
    res.status(400);
    throw new Error('Online payment is only available for package bookings');
  }
  if (booking.status === 'confirmed') {
    res.status(400);
    throw new Error('This booking is already confirmed');
  }
  if (booking.status !== 'pending') {
    res.status(400);
    throw new Error('Only pending bookings can be confirmed by payment');
  }
  if (!booking.payment?.orderId || booking.payment.orderId !== razorpayOrderId) {
    res.status(400);
    throw new Error('Payment order does not match this booking');
  }
  if (!razorpayPaymentId || !razorpaySignature) {
    res.status(400);
    throw new Error('razorpayPaymentId and razorpaySignature are required');
  }

  const valid = verifySignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
  });

  if (!valid) {
    booking.payment.status = 'failed';
    booking.payment.paymentId = String(razorpayPaymentId).slice(0, 120);
    booking.payment.signature = String(razorpaySignature).slice(0, 256);
    await booking.save();
    res.status(400);
    throw new Error('Payment signature verification failed. The booking is still pending.');
  }

  booking.payment.status = 'paid';
  booking.payment.paymentId = String(razorpayPaymentId).slice(0, 120);
  booking.payment.signature = String(razorpaySignature).slice(0, 256);
  booking.payment.paidAt = new Date();
  booking.status = 'confirmed';
  pushHistory(booking, 'confirmed', req.user._id, 'Payment signature verified');
  await booking.save();

  res.json({ success: true, data: booking });
});

module.exports = {
  createBooking,
  getMyBookings,
  getProviderBookings,
  getBookingById,
  updateBookingStatus,
  createBookingPaymentOrder,
  verifyBookingPayment,
};
