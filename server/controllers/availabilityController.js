const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Business = require('../models/Business');
const GuideAvailability = require('../models/GuideAvailability');

function isDateKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());
}

function canManageBusiness(user, business) {
  return Boolean(
    user &&
      business &&
      (user.role === 'admin' || business.owner?.toString() === user._id.toString())
  );
}

// @desc    Public availability calendar for a guide
// @route   GET /api/businesses/:id/availability?from=YYYY-MM-DD&to=YYYY-MM-DD
// @access  Public
const getGuideAvailability = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error('Invalid guide id');
  }

  const business = await Business.findOne({ _id: req.params.id, type: 'guide', status: 'approved' })
    .select('name destinationName guideFeeINR contact owner');
  if (!business) {
    res.status(404);
    throw new Error('Guide not found');
  }

  const today = new Date();
  const defaultFrom = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const defaultTo = new Date(defaultFrom);
  defaultTo.setUTCDate(defaultTo.getUTCDate() + 30);

  const from = isDateKey(req.query.from) ? req.query.from : defaultFrom.toISOString().slice(0, 10);
  const to = isDateKey(req.query.to) ? req.query.to : defaultTo.toISOString().slice(0, 10);

  const days = await GuideAvailability.find({
    business: business._id,
    dateKey: { $gte: from, $lte: to },
  })
    .sort({ dateKey: 1 })
    .select('dateKey status note');

  res.json({
    success: true,
    data: {
      business: {
        _id: business._id,
        name: business.name,
        destinationName: business.destinationName,
        guideFeeINR: business.guideFeeINR || 0,
      },
      from,
      to,
      days,
    },
  });
});

// @desc    Set one or more calendar days for a guide
// @route   PUT /api/businesses/:id/availability
// @access  Private (provider owner/admin)
const setGuideAvailability = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error('Invalid guide id');
  }

  const business = await Business.findById(req.params.id);
  if (!business || business.type !== 'guide') {
    res.status(404);
    throw new Error('Guide not found');
  }
  if (!canManageBusiness(req.user, business)) {
    res.status(403);
    throw new Error('Not authorized to manage this guide calendar');
  }

  const rawDays = Array.isArray(req.body.days) ? req.body.days : [req.body];
  if (!rawDays.length || rawDays.length > 62) {
    res.status(400);
    throw new Error('Provide between 1 and 62 calendar days');
  }

  const days = [];
  for (const entry of rawDays) {
    if (!isDateKey(entry.date)) {
      res.status(400);
      throw new Error('Each day needs a date in YYYY-MM-DD format');
    }
    if (!['available', 'unavailable'].includes(entry.status)) {
      res.status(400);
      throw new Error('Each day status must be "available" or "unavailable"');
    }
    days.push({
      date: entry.date,
      status: entry.status,
      note: typeof entry.note === 'string' ? entry.note.trim().slice(0, 200) : '',
    });
  }

  for (const day of days) {
    await GuideAvailability.findOneAndUpdate(
      { business: business._id, dateKey: day.date },
      {
        $set: {
          status: day.status,
          note: day.note,
          updatedBy: req.user._id,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const saved = await GuideAvailability.find({
    business: business._id,
    dateKey: { $in: days.map((day) => day.date) },
  }).sort({ dateKey: 1 });

  res.json({ success: true, count: saved.length, data: saved });
});

module.exports = { getGuideAvailability, setGuideAvailability };
