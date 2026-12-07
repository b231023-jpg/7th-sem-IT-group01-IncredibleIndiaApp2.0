const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Destination = require('../models/Destination');
const Hotel = require('../models/Hotel');
const Experience = require('../models/Experience');
const Business = require('../models/Business');
const Trip = require('../models/Trip');
const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Feedback = require('../models/Feedback');
const SavedItem = require('../models/SavedItem');
const AdminActivity = require('../models/AdminActivity');
const { recordAdminActivity } = require('../services/adminActivity');
const { sanitizeText } = require('../utils/validation');

// ---------------------------------------------------------------- helpers

function pageParams(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

function pagination(page, limit, total) {
  return { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) };
}

const escapeRegex = (term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function searchFilter(query, fields, value) {
  if (typeof value !== 'string' || !value.trim()) return;
  const regex = { $regex: escapeRegex(value.trim().slice(0, 80)), $options: 'i' };
  query.$or = fields.map((field) => ({ [field]: regex }));
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .slice(0, 80);
}

async function uniqueSlug(Model, base, currentId) {
  const root = slugify(base) || `item-${Date.now()}`;
  let slug = root;
  let n = 1;
  // Slugs must stay unique; append -2, -3 ... until free.
  for (;;) {
    const existing = await Model.findOne({ slug }).select('_id');
    if (!existing || String(existing._id) === String(currentId)) return slug;
    n += 1;
    slug = `${root}-${n}`;
  }
}

const asBool = (value) => value === true || value === 'true';

// --------------------------------------------------------------- overview

// @desc    KPIs and charts for the admin dashboard (real data only)
// @route   GET /api/admin/stats
// @access  Private (admin)
const getStats = asyncHandler(async (req, res) => {
  // Demo community accounts are excluded from every KPI and chart unless an
  // admin explicitly asks to include them.
  const includeDemo = req.query.includeDemo === 'true';
  const realUserFilter = includeDemo ? {} : { isDemo: { $ne: true } };

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);

  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);

  const [users, destinations, packages, hotels, experiences, businesses, trips, bookings, openFeedback] =
    await Promise.all([
      User.countDocuments(realUserFilter),
      Destination.countDocuments(),
      Package.countDocuments(),
      Hotel.countDocuments(),
      Experience.countDocuments(),
      Business.countDocuments(),
      Trip.countDocuments(realUserFilter),
      Booking.countDocuments(),
      Feedback.countDocuments({ status: 'new' }),
    ]);

  const [revenueAgg, ratingAgg, userGrowth, bookingsPerMonth, topDestinations, sentiment, languages] =
    await Promise.all([
      Booking.aggregate([
        { $match: { 'payment.status': 'paid' } },
        { $group: { _id: null, total: { $sum: '$amountINR' }, paid: { $sum: 1 } } },
      ]),
      Destination.aggregate([
        { $match: { reviewCount: { $gt: 0 } } },
        { $group: { _id: null, average: { $avg: '$rating' }, rated: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $match: { ...realUserFilter, createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Booking.aggregate([
        { $match: { createdAt: { $gte: twelveMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
            revenue: {
              $sum: { $cond: [{ $eq: ['$payment.status', 'paid'] }, '$amountINR', 0] },
            },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      SavedItem.aggregate([
        { $match: { itemType: 'destination' } },
        { $group: { _id: '$itemId', saves: { $sum: 1 } } },
        { $sort: { saves: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'destinations',
            localField: '_id',
            foreignField: '_id',
            as: 'destination',
          },
        },
        { $unwind: '$destination' },
        {
          $project: {
            _id: '$destination._id',
            name: '$destination.name',
            state: '$destination.state',
            saves: 1,
          },
        },
      ]),
      Review.aggregate([
        { $match: { hidden: { $ne: true } } },
        { $group: { _id: '$sentiment', count: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $match: realUserFilter },
        { $group: { _id: '$preferredLanguage', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
    ]);

  res.json({
    success: true,
    data: {
      counts: { users, destinations, packages, hotels, experiences, businesses, trips, bookings },
      kpis: {
        users,
        bookings,
        // "Test revenue" is the sum of bookings whose payment was verified.
        testRevenueINR: revenueAgg[0]?.total || 0,
        paidBookings: revenueAgg[0]?.paid || 0,
        averageRating: ratingAgg[0]?.average ? Number(ratingAgg[0].average.toFixed(2)) : null,
        ratedDestinations: ratingAgg[0]?.rated || 0,
        openFeedback,
      },
      userGrowth,
      bookingsPerMonth,
      topDestinations,
      sentiment,
      languages,
      includeDemo,
    },
  });
});

// ----------------------------------------------------------- destinations

const listDestinations = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const query = {};
  if (req.query.state) query.state = sanitizeText(req.query.state, 80);
  if (typeof req.query.published === 'string') query.published = asBool(req.query.published);
  searchFilter(query, ['name', 'state', 'slug'], req.query.search);

  const [items, total] = await Promise.all([
    Destination.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Destination.countDocuments(query),
  ]);
  res.json({ success: true, data: items, pagination: pagination(page, limit, total) });
});

const createDestination = asyncHandler(async (req, res) => {
  const name = sanitizeText(req.body.name, 120);
  const state = sanitizeText(req.body.state, 80);
  const description = sanitizeText(req.body.description, 6000);

  if (name.length < 2) {
    res.status(400);
    throw new Error('Destination name is required (at least 2 characters)');
  }
  if (state.length < 2) {
    res.status(400);
    throw new Error('State is required');
  }
  if (description.length < 20) {
    res.status(400);
    throw new Error('Description must be at least 20 characters');
  }

  const destination = await Destination.create({
    name,
    state,
    description,
    slug: await uniqueSlug(Destination, req.body.slug || name),
    shortDescription: sanitizeText(req.body.shortDescription, 300),
    region: sanitizeText(req.body.region, 80),
    heroImage: sanitizeText(req.body.heroImage, 500),
    images: Array.isArray(req.body.images) ? req.body.images.slice(0, 12).map((image) => sanitizeText(image, 500)) : [],
    bestSeason: Array.isArray(req.body.bestSeason) ? req.body.bestSeason.slice(0, 4) : [],
    tags: Array.isArray(req.body.tags) ? req.body.tags.slice(0, 12) : [],
    interests: Array.isArray(req.body.interests) ? req.body.interests.slice(0, 12) : [],
    avgCostPerDayINR: Math.max(0, Number(req.body.avgCostPerDayINR) || 0),
    published: req.body.published === undefined ? true : asBool(req.body.published),
    isHiddenGem: asBool(req.body.isHiddenGem),
    isTrending: asBool(req.body.isTrending),
  });

  await recordAdminActivity(req, {
    action: 'destination.create',
    targetType: 'destination',
    targetId: destination._id,
    targetLabel: `${destination.name} (${destination.state})`,
  });
  res.status(201).json({ success: true, data: destination });
});

const updateDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) {
    res.status(404);
    throw new Error('Destination not found');
  }

  const editable = [
    ['name', 120],
    ['state', 80],
    ['description', 6000],
    ['shortDescription', 300],
    ['region', 80],
    ['heroImage', 500],
  ];
  for (const [field, max] of editable) {
    if (typeof req.body[field] === 'string') destination[field] = sanitizeText(req.body[field], max);
  }
  if (Array.isArray(req.body.images)) destination.images = req.body.images.slice(0, 12).map((image) => sanitizeText(image, 500));
  if (Array.isArray(req.body.bestSeason)) destination.bestSeason = req.body.bestSeason.slice(0, 4);
  if (Array.isArray(req.body.tags)) destination.tags = req.body.tags.slice(0, 12);
  if (Array.isArray(req.body.interests)) destination.interests = req.body.interests.slice(0, 12);
  if (req.body.avgCostPerDayINR !== undefined) {
    destination.avgCostPerDayINR = Math.max(0, Number(req.body.avgCostPerDayINR) || 0);
  }
  if (['budget', 'moderate', 'premium', 'luxury'].includes(req.body.budgetLevel)) {
    destination.budgetLevel = req.body.budgetLevel;
  }
  if (req.body.published !== undefined) destination.published = asBool(req.body.published);
  if (req.body.isHiddenGem !== undefined) destination.isHiddenGem = asBool(req.body.isHiddenGem);
  if (req.body.isTrending !== undefined) destination.isTrending = asBool(req.body.isTrending);

  if (typeof req.body.name === 'string' || typeof req.body.slug === 'string') {
    destination.slug = await uniqueSlug(
      Destination,
      req.body.slug || destination.name,
      destination._id
    );
  }

  await destination.save();
  await recordAdminActivity(req, {
    action: 'destination.update',
    targetType: 'destination',
    targetId: destination._id,
    targetLabel: `${destination.name} (${destination.state})`,
  });
  res.json({ success: true, data: destination });
});

const setDestinationPublished = asyncHandler(async (req, res) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) {
    res.status(404);
    throw new Error('Destination not found');
  }
  const target = asBool(req.body.published);
  destination.published = target;
  await destination.save();

  await recordAdminActivity(req, {
    action: target ? 'destination.publish' : 'destination.unpublish',
    targetType: 'destination',
    targetId: destination._id,
    targetLabel: `${destination.name} (${destination.state})`,
  });
  res.json({ success: true, data: destination });
});

const deleteDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) {
    res.status(404);
    throw new Error('Destination not found');
  }

  const packageCount = await Package.countDocuments({ destinations: destination._id });
  if (packageCount > 0) {
    res.status(409);
    throw new Error(
      `This destination is part of ${packageCount} package(s). Remove it from those packages before deleting it.`
    );
  }

  const label = `${destination.name} (${destination.state})`;
  await destination.deleteOne();
  await recordAdminActivity(req, {
    action: 'destination.delete',
    targetType: 'destination',
    targetId: destination._id,
    targetLabel: label,
  });
  res.json({ success: true, data: { id: destination._id } });
});

// --------------------------------------------------------------- packages

const listPackages = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const query = {};
  if (typeof req.query.active === 'string') query.active = asBool(req.query.active);
  searchFilter(query, ['title', 'slug', 'description'], req.query.search);

  const [items, total] = await Promise.all([
    Package.find(query)
      .populate('destinations', 'name state')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Package.countDocuments(query),
  ]);
  res.json({ success: true, data: items, pagination: pagination(page, limit, total) });
});

function packageFields(body) {
  const fields = {};
  if (typeof body.title === 'string') fields.title = sanitizeText(body.title, 160);
  if (typeof body.description === 'string') fields.description = sanitizeText(body.description, 4000);
  if (body.durationDays !== undefined) fields.durationDays = Math.max(1, Number(body.durationDays) || 1);
  if (body.priceINR !== undefined) fields.priceINR = Math.max(0, Number(body.priceINR) || 0);
  if (Array.isArray(body.destinations)) fields.destinations = body.destinations.slice(0, 20);
  if (Array.isArray(body.images)) fields.images = body.images.slice(0, 12).map((image) => sanitizeText(image, 500));
  if (Array.isArray(body.itinerary)) {
    fields.itinerary = body.itinerary.slice(0, 60).map((day) => ({
      day: Math.max(1, Number(day.day) || 1),
      title: sanitizeText(day.title, 160),
      description: sanitizeText(day.description, 1200),
      meals: sanitizeText(day.meals, 200),
      stay: sanitizeText(day.stay, 200),
    }));
  }
  if (body.active !== undefined) fields.active = asBool(body.active);
  return fields;
}

const createPackage = asyncHandler(async (req, res) => {
  const fields = packageFields(req.body);
  if (!fields.title || fields.title.length < 3) {
    res.status(400);
    throw new Error('Package title is required');
  }
  if (!fields.description || fields.description.length < 20) {
    res.status(400);
    throw new Error('Package description must be at least 20 characters');
  }
  if (!fields.priceINR) {
    res.status(400);
    throw new Error('Package price must be greater than zero');
  }

  const pkg = await Package.create({
    ...fields,
    slug: await uniqueSlug(Package, req.body.slug || fields.title),
  });
  await pkg.populate('destinations', 'name state');

  await recordAdminActivity(req, {
    action: 'package.create',
    targetType: 'package',
    targetId: pkg._id,
    targetLabel: pkg.title,
  });
  res.status(201).json({ success: true, data: pkg });
});

const updatePackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) {
    res.status(404);
    throw new Error('Package not found');
  }

  const fields = packageFields(req.body);
  Object.assign(pkg, fields);
  if (typeof req.body.title === 'string' || typeof req.body.slug === 'string') {
    pkg.slug = await uniqueSlug(Package, req.body.slug || pkg.title, pkg._id);
  }
  await pkg.save();
  await pkg.populate('destinations', 'name state');

  await recordAdminActivity(req, {
    action: 'package.update',
    targetType: 'package',
    targetId: pkg._id,
    targetLabel: pkg.title,
  });
  res.json({ success: true, data: pkg });
});

const setPackageActive = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) {
    res.status(404);
    throw new Error('Package not found');
  }
  const target = asBool(req.body.active);
  pkg.active = target;
  await pkg.save();
  await pkg.populate('destinations', 'name state');

  await recordAdminActivity(req, {
    action: target ? 'package.publish' : 'package.unpublish',
    targetType: 'package',
    targetId: pkg._id,
    targetLabel: pkg.title,
  });
  res.json({ success: true, data: pkg });
});

const deletePackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) {
    res.status(404);
    throw new Error('Package not found');
  }

  const bookingCount = await Booking.countDocuments({ package: pkg._id });
  if (bookingCount > 0) {
    res.status(409);
    throw new Error(
      `This package has ${bookingCount} booking(s). Unpublish it instead so existing bookings keep their record.`
    );
  }

  const label = pkg.title;
  await pkg.deleteOne();
  await recordAdminActivity(req, {
    action: 'package.delete',
    targetType: 'package',
    targetId: pkg._id,
    targetLabel: label,
  });
  res.json({ success: true, data: { id: pkg._id } });
});

// --------------------------------------------------------------- bookings

const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled', 'requested', 'accepted', 'declined', 'completed'];

async function bookingQuery(query) {
  const filter = {};
  if (BOOKING_STATUSES.includes(query.status)) filter.status = query.status;
  if (query.type === 'package' || query.type === 'guide') filter.type = query.type;
  searchFilter(filter, ['itemName'], query.search);

  if (typeof query.search === 'string' && query.search.trim()) {
    const term = escapeRegex(query.search.trim().slice(0, 80));
    const users = await User.find({
      $or: [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
      ],
    }).select('_id');
    if (users.length) {
      const ids = users.map((user) => user._id);
      delete filter.$or;
      filter.$or = [
        { itemName: { $regex: term, $options: 'i' } },
        { user: { $in: ids } },
      ];
    }
  }
  return filter;
}

const listBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const filter = await bookingQuery(req.query);

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate('user', 'name email')
      .populate('package', 'title')
      .populate('business', 'name type')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, pagination: pagination(page, limit, total) });
});

const updateBookingStatus = asyncHandler(async (req, res) => {
  if (!BOOKING_STATUSES.includes(req.body.status)) {
    res.status(400);
    throw new Error('Invalid booking status');
  }
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const previous = booking.status;
  booking.status = req.body.status;
  booking.statusHistory.push({
    status: booking.status,
    by: req.user._id,
    note: sanitizeText(req.body.note, 500),
  });
  await booking.save();

  await recordAdminActivity(req, {
    action: 'booking.status',
    targetType: 'booking',
    targetId: booking._id,
    targetLabel: booking.itemName,
    detail: `${previous} -> ${booking.status}`,
  });
  res.json({ success: true, data: booking });
});

function csvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

const exportBookingsCsv = asyncHandler(async (req, res) => {
  const filter = await bookingQuery(req.query);
  const bookings = await Booking.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(5000);

  const header = [
    'Booking ID',
    'Type',
    'Item',
    'Traveller',
    'Email',
    'Travellers',
    'Travel date',
    'Amount INR',
    'Status',
    'Payment status',
    'Created at',
  ];
  const rows = bookings.map((booking) => [
    booking._id,
    booking.type,
    booking.itemName,
    booking.user?.name || '',
    booking.user?.email || '',
    booking.travelers,
    booking.travelDate ? booking.travelDate.toISOString().slice(0, 10) : '',
    booking.amountINR,
    booking.status,
    booking.payment?.status || '',
    booking.createdAt.toISOString(),
  ]);

  // BOM keeps Excel happy with the ₹-free numeric/UTF-8 text.
  const csv = `\uFEFF${[header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')}\r\n`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="bookings.csv"');
  res.send(csv);
});

// ------------------------------------------------------------------ users

const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const query = {};
  if (['traveler', 'provider', 'admin'].includes(req.query.role)) query.role = req.query.role;
  if (typeof req.query.blocked === 'string') query.blocked = asBool(req.query.blocked);
  searchFilter(query, ['name', 'email'], req.query.search);

  const [items, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(query),
  ]);
  res.json({ success: true, data: items, pagination: pagination(page, limit, total) });
});

const updateUserRole = asyncHandler(async (req, res) => {
  if (!['traveler', 'provider', 'admin'].includes(req.body.role)) {
    res.status(400);
    throw new Error('Invalid role');
  }
  if (String(req.user._id) === String(req.params.id)) {
    res.status(400);
    throw new Error('You cannot change your own role');
  }
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const previous = user.role;
  user.role = req.body.role;
  if (req.body.role === 'provider') user.isProvider = true;
  await user.save();

  await recordAdminActivity(req, {
    action: 'user.role',
    targetType: 'user',
    targetId: user._id,
    targetLabel: `${user.name} <${user.email}>`,
    detail: `${previous} -> ${user.role}`,
  });
  res.json({ success: true, data: user });
});

const setUserBlocked = asyncHandler(async (req, res) => {
  const target = asBool(req.body.blocked);
  if (String(req.user._id) === String(req.params.id)) {
    res.status(400);
    throw new Error('You cannot block your own account');
  }
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.blocked = target;
  await user.save();

  await recordAdminActivity(req, {
    action: target ? 'user.block' : 'user.unblock',
    targetType: 'user',
    targetId: user._id,
    targetLabel: `${user.name} <${user.email}>`,
  });
  res.json({ success: true, data: user });
});

// ------------------------------------------------------------- businesses

const listAllBusinesses = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const query = {};
  if (['pending', 'approved', 'suspended'].includes(req.query.status)) query.status = req.query.status;
  if (['guide', 'cook', 'artisan'].includes(req.query.type)) query.type = req.query.type;
  searchFilter(query, ['name', 'destinationName'], req.query.search);

  const [items, total] = await Promise.all([
    Business.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Business.countDocuments(query),
  ]);
  res.json({
    success: true,
    data: items,
    pagination: pagination(page, limit, total),
    statuses: ['pending', 'approved', 'suspended'],
  });
});

const updateBusinessStatus = asyncHandler(async (req, res) => {
  if (!['pending', 'approved', 'suspended'].includes(req.body.status)) {
    res.status(400);
    throw new Error('Invalid business status');
  }
  const business = await Business.findById(req.params.id);
  if (!business) {
    res.status(404);
    throw new Error('Business not found');
  }
  const previous = business.status;
  business.status = req.body.status;
  await business.save();

  await recordAdminActivity(req, {
    action: 'business.status',
    targetType: 'business',
    targetId: business._id,
    targetLabel: business.name,
    detail: `${previous} -> ${business.status}`,
  });
  res.json({ success: true, data: business });
});

// --------------------------------------------------------------- reviews

const listReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const query = {};
  if (['positive', 'neutral', 'negative'].includes(req.query.sentiment)) query.sentiment = req.query.sentiment;
  if (['destination', 'hotel', 'experience', 'business'].includes(req.query.itemType)) query.itemType = req.query.itemType;
  if (typeof req.query.hidden === 'string') query.hidden = asBool(req.query.hidden);
  searchFilter(query, ['comment', 'userName'], req.query.search);

  const [items, total] = await Promise.all([
    Review.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(query),
  ]);
  res.json({ success: true, data: items, pagination: pagination(page, limit, total) });
});

const setReviewHidden = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }
  const target = asBool(req.body.hidden);
  review.hidden = target;
  await review.save();

  await recordAdminActivity(req, {
    action: target ? 'review.hide' : 'review.unhide',
    targetType: 'review',
    targetId: review._id,
    targetLabel: `${review.userName} (${review.rating}★)`,
  });
  res.json({ success: true, data: review });
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }
  const label = `${review.userName} (${review.rating}★)`;
  await review.deleteOne();

  await recordAdminActivity(req, {
    action: 'review.delete',
    targetType: 'review',
    targetId: review._id,
    targetLabel: label,
  });
  res.json({ success: true, data: { id: review._id } });
});

// -------------------------------------------------------------- activity

const listActivity = asyncHandler(async (req, res) => {
  const { page, limit, skip } = pageParams(req.query);
  const query = {};
  if (typeof req.query.targetType === 'string') query.targetType = req.query.targetType;
  searchFilter(query, ['actorName', 'action', 'targetLabel'], req.query.search);

  const [items, total] = await Promise.all([
    AdminActivity.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AdminActivity.countDocuments(query),
  ]);
  res.json({ success: true, data: items, pagination: pagination(page, limit, total) });
});

module.exports = {
  getStats,
  listDestinations,
  createDestination,
  updateDestination,
  setDestinationPublished,
  deleteDestination,
  listPackages,
  createPackage,
  updatePackage,
  setPackageActive,
  deletePackage,
  listBookings,
  updateBookingStatus,
  exportBookingsCsv,
  listUsers,
  updateUserRole,
  setUserBlocked,
  listAllBusinesses,
  updateBusinessStatus,
  listReviews,
  setReviewHidden,
  deleteReview,
  listActivity,
};
