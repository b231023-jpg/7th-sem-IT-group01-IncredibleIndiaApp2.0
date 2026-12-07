process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'booking-access-test-secret-key-please-change';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra_booking_access_test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../server');
const Destination = require('../models/Destination');
const Package = require('../models/Package');
const Business = require('../models/Business');
const Booking = require('../models/Booking');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

let travelerA;
let travelerB;
let providerA;
let providerB;
let admin;
let destination;
let pkg;
let guideA;
let packageBooking;
let guideBooking;

async function register(name, email, role = 'traveler') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'Password123!' });
  assert.equal(res.status, 201, res.text);

  if (role !== 'traveler') {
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

  // Keep the payment branch deterministic even if server/.env has keys.
  process.env.RAZORPAY_KEY_ID = '';
  process.env.RAZORPAY_KEY_SECRET = '';

  const stamp = Date.now();
  travelerA = await register('Access Traveller A', `access-a-${stamp}@example.test`);
  travelerB = await register('Access Traveller B', `access-b-${stamp}@example.test`);
  providerA = await register('Access Provider A', `access-provider-a-${stamp}@example.test`, 'provider');
  providerB = await register('Access Provider B', `access-provider-b-${stamp}@example.test`, 'provider');
  admin = await register('Access Admin', `access-admin-${stamp}@example.test`, 'admin');

  destination = await Destination.create({
    name: 'Access Test Dest',
    slug: `access-test-dest-${stamp}`,
    state: 'Rajasthan',
    description: 'A destination created only for the booking access suite.',
    avgCostPerDayINR: 1800,
    bestSeason: ['winter'],
    latitude: 26.5,
    longitude: 74.2,
  });

  pkg = await Package.create({
    title: 'Access Test Package',
    slug: `access-test-package-${stamp}`,
    description: 'A package created only for the booking access suite.',
    durationDays: 2,
    priceINR: 9000,
    destinations: [destination._id],
    itinerary: [{ day: 1, title: 'Arrival', description: 'Check in.' }],
    active: true,
    sampleData: true,
  });

  guideA = await Business.create({
    owner: providerA.user._id,
    name: 'Access Test Guide A',
    type: 'guide',
    destination: destination._id,
    destinationName: destination.name,
    description: 'A guide created only for the booking access suite.',
    guideFeeINR: 1200,
    status: 'approved',
  });
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('anonymous requests to booking routes are rejected', async () => {
  const mine = await request(app).get('/api/bookings/mine');
  assert.equal(mine.status, 401);

  const single = await request(app).get('/api/bookings/000000000000000000000000');
  assert.equal(single.status, 401);

  const status = await request(app)
    .patch('/api/bookings/000000000000000000000000/status')
    .send({ status: 'cancelled' });
  assert.equal(status.status, 401);
});

test('another traveller cannot read, cancel or pay for a booking', async () => {
  const created = await request(app)
    .post('/api/bookings')
    .set(auth(travelerA))
    .send({ type: 'package', packageId: pkg._id, travelers: 2, travelDate: futureDate(11) });
  assert.equal(created.status, 201, created.text);
  packageBooking = created.body.data;

  const read = await request(app).get(`/api/bookings/${packageBooking._id}`).set(auth(travelerB));
  assert.equal(read.status, 403);

  const cancel = await request(app)
    .patch(`/api/bookings/${packageBooking._id}/status`)
    .set(auth(travelerB))
    .send({ status: 'cancelled' });
  assert.equal(cancel.status, 403);

  const pay = await request(app)
    .post(`/api/bookings/${packageBooking._id}/payment-order`)
    .set(auth(travelerB));
  assert.equal(pay.status, 403);

  const verify = await request(app)
    .post(`/api/bookings/${packageBooking._id}/verify-payment`)
    .set(auth(travelerB))
    .send({ razorpayOrderId: 'order_forged', razorpayPaymentId: 'pay_forged', razorpaySignature: 'x' });
  assert.equal(verify.status, 403);

  const stored = await Booking.findById(packageBooking._id);
  assert.equal(stored.status, 'pending');
});

test('a provider cannot read or accept another provider\'s guide request', async () => {
  const created = await request(app)
    .post('/api/bookings')
    .set(auth(travelerA))
    .send({ type: 'guide', businessId: guideA._id, travelers: 1, travelDate: futureDate(14) });
  assert.equal(created.status, 201, created.text);
  guideBooking = created.body.data;

  const read = await request(app).get(`/api/bookings/${guideBooking._id}`).set(auth(providerB));
  assert.equal(read.status, 403);

  const accept = await request(app)
    .patch(`/api/bookings/${guideBooking._id}/status`)
    .set(auth(providerB))
    .send({ status: 'accepted' });
  assert.equal(accept.status, 403);

  const otherList = await request(app).get('/api/bookings/provider').set(auth(providerB));
  assert.equal(otherList.status, 200, otherList.text);
  assert.equal(otherList.body.count, 0);

  const ownList = await request(app).get('/api/bookings/provider').set(auth(providerA));
  assert.equal(ownList.status, 200, ownList.text);
  assert.equal(ownList.body.count, 1);
  assert.equal(ownList.body.data[0]._id, guideBooking._id);

  const travelerAttempt = await request(app).get('/api/bookings/provider').set(auth(travelerA));
  assert.equal(travelerAttempt.status, 403);

  const adminRead = await request(app).get(`/api/bookings/${guideBooking._id}`).set(auth(admin));
  assert.equal(adminRead.status, 200, adminRead.text);
});

test('booking payloads never expose the provider account id', async () => {
  const travelerView = await request(app)
    .get(`/api/bookings/${guideBooking._id}`)
    .set(auth(travelerA));
  assert.equal(travelerView.status, 200, travelerView.text);
  assert.equal(travelerView.body.data.business.owner, undefined);

  const providerView = await request(app)
    .get(`/api/bookings/${guideBooking._id}`)
    .set(auth(providerA));
  assert.equal(providerView.status, 200, providerView.text);
  assert.equal(providerView.body.data.business.owner, undefined);
});

test('a provider cannot request a booking on their own listing', async () => {
  const res = await request(app)
    .post('/api/bookings')
    .set(auth(providerA))
    .send({ type: 'guide', businessId: guideA._id, travelers: 1, travelDate: futureDate(17) });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /own listing/i);
});

test('guide bookings cannot use the package payment confirmation route', async () => {
  const res = await request(app)
    .post(`/api/bookings/${guideBooking._id}/verify-payment`)
    .set(auth(travelerA))
    .send({ razorpayOrderId: 'order_guide', razorpayPaymentId: 'pay_guide', razorpaySignature: 'x' });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /only available for package bookings/i);

  const stored = await Booking.findById(guideBooking._id);
  assert.equal(stored.status, 'requested');
});

test('unknown and malformed booking ids return 404 instead of a server error', async () => {
  const missing = await request(app)
    .get('/api/bookings/000000000000000000000000')
    .set(auth(travelerA));
  assert.equal(missing.status, 404);

  const malformed = await request(app).get('/api/bookings/not-an-id').set(auth(travelerA));
  assert.equal(malformed.status, 404);
});
