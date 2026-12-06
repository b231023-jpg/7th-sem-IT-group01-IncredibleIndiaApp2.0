const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Business = require('../models/Business');
const Destination = require('../models/Destination');

// Providers may only write the listing's own content. Ownership, moderation
// status, verification and rating/review/analytics counters are decided by
// the server, never by the request body.
const BUSINESS_FIELDS = [
  'name',
  'type',
  'destination',
  'destinationName',
  'description',
  'images',
  'contact',
  'languagesSpoken',
  'guideFeeINR',
];

function pickBusinessFields(body = {}) {
  const picked = {};
  for (const field of BUSINESS_FIELDS) {
    if (body[field] !== undefined) picked[field] = body[field];
  }
  if (picked.contact !== undefined) {
    const contact = picked.contact || {};
    picked.contact = {
      phone: contact.phone ? String(contact.phone) : '',
      email: contact.email ? String(contact.email) : '',
    };
  }
  return picked;
}

async function destinationExists(destinationId) {
  if (!destinationId) return true;
  if (!mongoose.isValidObjectId(destinationId)) return false;
  const destination = await Destination.findById(destinationId).select('_id');
  return Boolean(destination);
}

// @desc    Get businesses with filters
// @route   GET /api/businesses
// @access  Public
const getBusinesses = asyncHandler(async (req, res) => {
  const { destination, type, limit } = req.query;
  const query = { status: 'approved' };
  if (destination) query.destination = destination;
  if (type) query.type = type;

  let cursor = Business.find(query).sort({ rating: -1 });
  if (limit) cursor = cursor.limit(parseInt(limit, 10));

  const businesses = await cursor.exec();
  res.json({ success: true, count: businesses.length, data: businesses });
});

// @desc    Get single business
// @route   GET /api/businesses/:id
// @access  Public
const getBusinessById = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id);
  if (!business) {
    res.status(404);
    throw new Error('Business not found');
  }
  business.analytics.views += 1;
  await business.save();
  res.json({ success: true, data: business });
});

// @desc    Create a listing (provider)
// @route   POST /api/businesses
// @access  Private (provider)
const createBusiness = asyncHandler(async (req, res) => {
  if (!(await destinationExists(req.body.destination))) {
    res.status(400);
    throw new Error('Destination not found');
  }
  const business = await Business.create({
    ...pickBusinessFields(req.body),
    owner: req.user._id,
    status: 'pending',
    verified: false,
    reviewCount: 0,
  });
  res.status(201).json({ success: true, data: business });
});

// @desc    Get my listings (provider)
// @route   GET /api/businesses/mine
// @access  Private (provider)
const getMyBusinesses = asyncHandler(async (req, res) => {
  const businesses = await Business.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: businesses.length, data: businesses });
});

// @desc    Update a listing (provider, owner only)
// @route   PUT /api/businesses/:id
// @access  Private (provider)
const updateBusiness = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id);
  if (!business) {
    res.status(404);
    throw new Error('Listing not found');
  }
  if (business.owner?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to edit this listing');
  }
  const updates = pickBusinessFields(req.body);
  if (updates.destination && !(await destinationExists(updates.destination))) {
    res.status(400);
    throw new Error('Destination not found');
  }
  Object.assign(business, updates);
  await business.save();
  res.json({ success: true, data: business });
});

// @desc    Delete a listing (provider, owner only)
// @route   DELETE /api/businesses/:id
// @access  Private (provider)
const deleteBusiness = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id);
  if (!business) {
    res.status(404);
    throw new Error('Listing not found');
  }
  if (business.owner?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this listing');
  }
  await business.deleteOne();
  res.json({ success: true, message: 'Listing deleted' });
});

// @desc    Submit inquiry to a business
// @route   POST /api/businesses/:id/inquiries
// @access  Public
const submitInquiry = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id);
  if (!business) {
    res.status(404);
    throw new Error('Listing not found');
  }
  business.inquiries.push(req.body);
  business.analytics.inquiriesCount += 1;
  await business.save();
  res.status(201).json({ success: true, message: 'Inquiry submitted' });
});

module.exports = {
  getBusinesses,
  getBusinessById,
  createBusiness,
  getMyBusinesses,
  updateBusiness,
  deleteBusiness,
  submitInquiry,
};
