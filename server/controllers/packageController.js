const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Package = require('../models/Package');

function clampInt(value, fallback, min, max) {
  const parsed = parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

// @desc    Public package list with destination, price and duration filters
// @route   GET /api/packages
// @access  Public
const getPackages = asyncHandler(async (req, res) => {
  const { destination, search, sort = 'recommended' } = req.query;
  const query = { active: true };

  if (destination && mongoose.isValidObjectId(destination)) query.destinations = destination;
  if (search && typeof search === 'string' && search.trim()) {
    query.$text = { $search: search.trim().slice(0, 80) };
  }

  const minPrice = Number(req.query.minPrice);
  const maxPrice = Number(req.query.maxPrice);
  const minDuration = Number(req.query.minDuration);
  const maxDuration = Number(req.query.maxDuration);
  if (Number.isFinite(minPrice) && minPrice >= 0) query.priceINR = { ...(query.priceINR || {}), $gte: minPrice };
  if (Number.isFinite(maxPrice) && maxPrice >= 0) query.priceINR = { ...(query.priceINR || {}), $lte: maxPrice };
  if (Number.isFinite(minDuration) && minDuration > 0) query.durationDays = { ...(query.durationDays || {}), $gte: minDuration };
  if (Number.isFinite(maxDuration) && maxDuration > 0) query.durationDays = { ...(query.durationDays || {}), $lte: maxDuration };

  const sortMap = {
    'price-low': { priceINR: 1 },
    'price-high': { priceINR: -1 },
    duration: { durationDays: 1 },
    newest: { createdAt: -1 },
    recommended: { sampleData: 1, durationDays: 1, priceINR: 1 },
  };

  const page = clampInt(req.query.page, 1, 1, 1000);
  const limit = clampInt(req.query.limit, 24, 1, 48);

  const [packages, total] = await Promise.all([
    Package.find(query)
      .populate('destinations', 'name slug state heroImage')
      .sort(sortMap[sort] || sortMap.recommended)
      .skip((page - 1) * limit)
      .limit(limit),
    Package.countDocuments(query),
  ]);

  res.json({
    success: true,
    count: packages.length,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    data: packages,
  });
});

// @desc    Public package detail by slug or id
// @route   GET /api/packages/:idOrSlug
// @access  Public
const getPackageByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const filter = mongoose.isValidObjectId(idOrSlug)
    ? { _id: idOrSlug, active: true }
    : { slug: String(idOrSlug).toLowerCase(), active: true };

  const pkg = await Package.findOne(filter).populate('destinations', 'name slug state heroImage latitude longitude');
  if (!pkg) {
    res.status(404);
    throw new Error('Package not found');
  }

  res.json({ success: true, data: pkg });
});

module.exports = { getPackages, getPackageByIdOrSlug };
