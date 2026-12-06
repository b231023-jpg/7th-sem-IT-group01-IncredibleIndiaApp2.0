process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'booking-test-secret-key-please-change';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra_booking_test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../server');
const Destination = require('../models/Destination');
const Package = require('../models/Package');
const Business = require('../models/Business');
const Booking = require('../models/Booking');
const GuideAvailability = require('../models/GuideAvailability');
const Feedback = require('../models/Feedback');
const Review = require('../models/Review');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

let traveler;
let otherTraveler;
let provider;
let otherProvider;
let admin;
let destination;
let pkg;
let guide;

async function register(name, email, role = 'traveler') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'Password123!' });
  assert.equal(res.status, 201, res.text);

  if (role !== 'traveler') {
    // Public registration deliberately ignores a client-supplied role.
    const user = await User.findByIdAndUpdate(res.body.user._id, { role }, { new: true });
    return { token: generateToken(user._id, user.role), user: user.toSafeObject() };
  }

  return { token: res.body.token, user: res.body.user };
}

function auth(who) {
  return { Authorization: `Bearer ${who.token}` };
}

function futureDate(offsetDays = 10) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();

  // Make the "not configured" branch deterministic even if server/.env has keys.
  process.env.RAZORPAY_KEY_ID = '';
  process.env.RAZORPAY_KEY_SECRET = '';

  traveler = await register('Booking Traveller', `booking-traveller-${Date.now()}@example.test`);
  otherTraveler = await register('Other Traveller', `booking-other-${Date.now()}@example.test`);
  provider = await register('Guide Provider', `booking-provider-${Date.now()}@example.test`, 'provider');
  otherProvider = await register('Other Provider', `booking-other-provider-${Date.now()}@example.test`, 'provider');
  admin = await register('Booking Admin', `booking-admin-${Date.now()}@example.test`, 'admin');

  destination = await Destination.create({
    name: 'Test Heritage City',
    slug: `test-heritage-${Date.now()}`,
    state: 'Rajasthan',
    description: 'A destination created only for the booking test suite.',
    avgCostPerDayINR: 2000,
    bestSeason: ['winter'],
    latitude: 26.9,
    longitude: 75.8,
  });

  pkg = await Package.create({
    title: 'Test Fort Package',
    slug: `test-fort-package-${Date.now()}`,
    description: 'A package created only for the booking test suite.',
    durationDays: 3,
    priceINR: 12000,
    destinations: [destination._id],
    itinerary: [{ day: 1, title: 'Arrival', description: 'Check in.' }],
    active: true,
    sampleData: true,
  });

  guide = await Business.create({
    owner: provider.user._id,
    name: 'Test Local Guide',
    type: 'guide',
    destination: destination._id,
    destinationName: destination.name,
    description: 'A guide created only for the booking test suite.',
    guideFeeINR: 1500,
    status: 'approved',
  });
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('package list returns active packages and supports filters', async () => {
  const res = await request(app).get(`/api/packages?destination=${destination._id}&maxPrice=20000&maxDuration=5`);
  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.count, 1);
  assert.equal(res.body.data[0].slug, pkg.slug);
  assert.equal(res.body.data[0].destinations[0].name, destination.name);
});

test('package detail is public by slug', async () => {
  const res = await request(app).get(`/api/packages/${pkg.slug}`);
  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.data.title, 'Test Fort Package');
});

test('package booking amount is computed on the server and starts pending', async () => {
  const res = await request(app)
    .post('/api/bookings')
    .set(auth(traveler))
    .send({
      type: 'package',
      packageId: pkg._id,
      travelers: 3,
      travelDate: futureDate(12),
      amountINR: 1,
      status: 'confirmed',
    });

  assert.equal(res.status, 201, res.text);
  assert.equal(res.body.data.amountINR, 36000);
  assert.equal(res.body.data.status, 'pending');
  assert.equal(res.body.paymentConfigured, false);
  assert.equal(res.body.data.payment.status, 'not_configured');
});

test('traveller only sees their own bookings and other users are rejected', async () => {
  const mine = await request(app).get('/api/bookings/mine').set(auth(traveler));
  assert.equal(mine.status, 200, mine.text);
  assert.equal(mine.body.count, 1);

  const other = await request(app).get(`/api/bookings/${mine.body.data[0]._id}`).set(auth(otherTraveler));
  assert.equal(other.status, 403);
});

test('traveller can cancel a pending package booking', async () => {
  const mine = await request(app).get('/api/bookings/mine').set(auth(traveler));
  const res = await request(app)
    .patch(`/api/bookings/${mine.body.data[0]._id}/status`)
    .set(auth(traveler))
    .send({ status: 'cancelled' });
  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.data.status, 'cancelled');
});

test('payment order is refused with a clear message when Razorpay keys are missing', async () => {
  const created = await request(app)
    .post('/api/bookings')
    .set(auth(traveler))
    .send({ type: 'package', packageId: pkg._id, travelers: 2, travelDate: futureDate(15) });
  assert.equal(created.status, 201, created.text);

  const res = await request(app)
    .post(`/api/bookings/${created.body.data._id}/payment-order`)
    .set(auth(traveler));
  assert.equal(res.status, 501);
  assert.match(res.body.message, /RAZORPAY_KEY_ID/);

  const booking = await Booking.findById(created.body.data._id);
  assert.equal(booking.status, 'pending');
});

test('an invalid payment signature never confirms the booking', async () => {
  process.env.RAZORPAY_KEY_ID = 'rzp_test_booking';
  process.env.RAZORPAY_KEY_SECRET = 'booking-test-secret';

  const created = await request(app)
    .post('/api/bookings')
    .set(auth(traveler))
    .send({ type: 'package', packageId: pkg._id, travelers: 1, travelDate: futureDate(18) });
  assert.equal(created.status, 201, created.text);

  await Booking.findByIdAndUpdate(created.body.data._id, {
    'payment.orderId': 'order_test_invalid',
    'payment.status': 'created',
  });

  const res = await request(app)
    .post(`/api/bookings/${created.body.data._id}/verify-payment`)
    .set(auth(traveler))
    .send({ razorpayOrderId: 'order_test_invalid', razorpayPaymentId: 'pay_test', razorpaySignature: 'bad-signature' });

  assert.equal(res.status, 400);
  const booking = await Booking.findById(created.body.data._id);
  assert.equal(booking.status, 'pending');
  assert.equal(booking.payment.status, 'failed');
});

test('a valid payment signature confirms the booking', async () => {
  process.env.RAZORPAY_KEY_ID = 'rzp_test_booking';
  process.env.RAZORPAY_KEY_SECRET = 'booking-test-secret';

  const created = await request(app)
    .post('/api/bookings')
    .set(auth(traveler))
    .send({ type: 'package', packageId: pkg._id, travelers: 2, travelDate: futureDate(21) });
  assert.equal(created.status, 201, created.text);

  const orderId = 'order_test_valid';
  await Booking.findByIdAndUpdate(created.body.data._id, {
    'payment.orderId': orderId,
    'payment.status': 'created',
  });

  const signature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|pay_test_valid`)
    .digest('hex');

  const res = await request(app)
    .post(`/api/bookings/${created.body.data._id}/verify-payment`)
    .set(auth(traveler))
    .send({ razorpayOrderId: orderId, razorpayPaymentId: 'pay_test_valid', razorpaySignature: signature });

  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.data.status, 'confirmed');
  assert.equal(res.body.data.payment.status, 'paid');
});

test('guide availability blocks an unavailable date', async () => {
  const date = futureDate(25);
  const set = await request(app)
    .put(`/api/businesses/${guide._id}/availability`)
    .set(auth(provider))
    .send({ days: [{ date, status: 'unavailable' }] });
  assert.equal(set.status, 200, set.text);

  const res = await request(app)
    .post('/api/bookings')
    .set(auth(traveler))
    .send({ type: 'guide', businessId: guide._id, travelers: 2, travelDate: date });
  assert.equal(res.status, 409);
});

test('guide request workflow is provider-owned and moves requested -> accepted -> completed', async () => {
  const date = futureDate(28);
  const created = await request(app)
    .post('/api/bookings')
    .set(auth(traveler))
    .send({ type: 'guide', businessId: guide._id, travelers: 2, travelDate: date, contactNote: 'Hindi-speaking guide please' });
  assert.equal(created.status, 201, created.text);
  assert.equal(created.body.data.status, 'requested');
  assert.equal(created.body.data.amountINR, 3000);

  const forbidden = await request(app)
    .patch(`/api/bookings/${created.body.data._id}/status`)
    .set(auth(otherProvider))
    .send({ status: 'accepted' });
  assert.equal(forbidden.status, 403);

  const accepted = await request(app)
    .patch(`/api/bookings/${created.body.data._id}/status`)
    .set(auth(provider))
    .send({ status: 'accepted' });
  assert.equal(accepted.status, 200, accepted.text);
  assert.equal(accepted.body.data.status, 'accepted');

  const reserved = await GuideAvailability.findOne({ business: guide._id, dateKey: date });
  assert.equal(reserved.status, 'unavailable');

  const completed = await request(app)
    .patch(`/api/bookings/${created.body.data._id}/status`)
    .set(auth(provider))
    .send({ status: 'completed' });
  assert.equal(completed.status, 200, completed.text);
  assert.equal(completed.body.data.status, 'completed');
});

test('public guide availability calendar returns seeded/set days', async () => {
  const res = await request(app).get(`/api/businesses/${guide._id}/availability`);
  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.data.business.name, 'Test Local Guide');
  assert.ok(Array.isArray(res.body.data.days));
});

test('feedback validation rejects a bad email and strips markup from stored text', async () => {
  const bad = await request(app)
    .post('/api/feedback')
    .send({ name: 'Test', email: 'not-an-email', message: 'This is a valid length message.' });
  assert.equal(bad.status, 400);

  const good = await request(app)
    .post('/api/feedback')
    .send({
      name: '<b>Test User</b>',
      email: 'feedback@example.test',
      message: '<script>alert(1)</script> This is a real feedback message about the platform.',
    });
  assert.equal(good.status, 201, good.text);

  const stored = await Feedback.findOne({ email: 'feedback@example.test' });
  assert.equal(stored.name, 'Test User');
  assert.ok(!stored.message.includes('<script>'));
  assert.match(stored.message, /real feedback message/);
});

test('review sentiment is keyword-based and updates with the review', async () => {
  const created = await request(app)
    .post('/api/reviews')
    .set(auth(traveler))
    .send({ itemType: 'destination', itemId: destination._id, rating: 5, comment: 'Amazing and beautiful place, loved it.' });
  assert.equal(created.status, 201, created.text);
  assert.equal(created.body.data.sentiment, 'positive');
  assert.equal(created.body.data.sentimentMethod, 'keyword-based');

  const updated = await request(app)
    .put(`/api/reviews/${created.body.data._id}`)
    .set(auth(traveler))
    .send({ rating: 1, comment: 'Terrible and dirty, would avoid.' });
  assert.equal(updated.status, 200, updated.text);
  assert.equal(updated.body.data.sentiment, 'negative');
});

test('saved destinations add a reason to authenticated recommendations', async () => {
  await request(app)
    .post('/api/saved')
    .set(auth(traveler))
    .send({ itemType: 'destination', itemId: destination._id, itemName: destination.name });

  const res = await request(app)
    .post('/api/ai/recommend')
    .set(auth(traveler))
    .send({ interests: ['History'], budgetTier: 'moderate', limit: 5 });

  assert.equal(res.status, 200, res.text);
  const match = res.body.data.find((item) => item.destination._id === String(destination._id));
  assert.ok(match, 'saved destination should be in the recommendation response');
  assert.ok(match.reasons.some((reason) => /saved this destination/i.test(reason)));
});
