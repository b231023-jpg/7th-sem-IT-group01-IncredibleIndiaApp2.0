process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'admin-test-secret-key-please-change';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra_admin_test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../server');
const User = require('../models/User');
const Destination = require('../models/Destination');
const Package = require('../models/Package');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Feedback = require('../models/Feedback');
const SavedItem = require('../models/SavedItem');
const AdminActivity = require('../models/AdminActivity');
const generateToken = require('../utils/generateToken');

let admin;
let traveler;
let provider;
let adminToken;
let travelerToken;

function tokenFor(user) {
  return generateToken(user._id, user.role);
}

async function register(name, role = 'traveler') {
  const email = `${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}@example.test`;
  const res = await request(app).post('/api/auth/register').send({ name, email, password: 'Password123!' });
  assert.equal(res.status, 201, res.text);
  const user = await User.findByIdAndUpdate(res.body.user._id, { role }, { new: true });
  return { user, token: tokenFor(user) };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

let destination;
let pkg;
let booking;
let review;
let feedback;

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();

  admin = await register('Admin Person', 'admin');
  traveler = await register('Traveller Person');
  provider = await register('Provider Person', 'provider');
  adminToken = admin.token;
  travelerToken = traveler.token;

  destination = await Destination.create({
    name: 'Admin Test Fort',
    slug: `admin-test-fort-${Date.now()}`,
    state: 'Rajasthan',
    description: 'A destination created only for the admin test suite.',
    avgCostPerDayINR: 2000,
    bestSeason: ['winter'],
  });

  pkg = await Package.create({
    title: 'Admin Test Package',
    slug: `admin-test-package-${Date.now()}`,
    description: 'A package created only for the admin test suite.',
    durationDays: 3,
    priceINR: 12000,
    destinations: [destination._id],
    itinerary: [{ day: 1, title: 'Arrival' }],
    active: true,
  });

  booking = await Booking.create({
    user: traveler.user._id,
    type: 'package',
    package: pkg._id,
    itemName: pkg.title,
    travelers: 2,
    travelDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    amountINR: 24000,
    status: 'pending',
    payment: { status: 'paid', orderId: 'order_admin_test', paymentId: 'pay_admin_test' },
  });

  review = await Review.create({
    user: traveler.user._id,
    userName: traveler.user.name,
    itemType: 'destination',
    itemId: destination._id,
    rating: 2,
    comment: 'Boring and crowded place, would avoid.',
    sentiment: 'negative',
  });

  feedback = await Feedback.create({
    name: 'Feedback Person',
    email: 'feedback-admin@example.test',
    topic: 'support',
    message: 'A real feedback message for the admin dashboard test.',
  });

  await SavedItem.create({
    user: traveler.user._id,
    itemType: 'destination',
    itemId: destination._id,
    itemName: destination.name,
  });
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('admin endpoints reject non-admin users', async () => {
  for (const path of ['/api/admin/stats', '/api/admin/users', '/api/admin/bookings', '/api/admin/activity']) {
    const res = await request(app).get(path).set(auth(travelerToken));
    assert.equal(res.status, 403, `${path} should be admin-only`);
  }
  const anonymous = await request(app).get('/api/admin/stats');
  assert.equal(anonymous.status, 401);
});

test('overview reports real KPIs and chart data', async () => {
  const res = await request(app).get('/api/admin/stats').set(auth(adminToken));
  assert.equal(res.status, 200, res.text);
  const { kpis, counts, topDestinations, sentiment, languages, bookingsPerMonth } = res.body.data;

  assert.equal(kpis.users, 3);
  assert.equal(kpis.bookings, 1);
  assert.equal(kpis.testRevenueINR, 24000);
  assert.equal(kpis.paidBookings, 1);
  assert.equal(kpis.openFeedback, 1);
  assert.equal(kpis.averageRating, null, 'no destination has reviewCount>0');
  assert.equal(counts.destinations, 1);

  assert.equal(topDestinations.length, 1);
  assert.equal(topDestinations[0].name, 'Admin Test Fort');
  assert.equal(topDestinations[0].saves, 1);

  const negative = sentiment.find((entry) => entry._id === 'negative');
  assert.equal(negative.count, 1);

  assert.ok(bookingsPerMonth.length >= 1);
  assert.ok(languages.find((entry) => entry._id === 'en').count >= 3);
});

test('destinations can be created, edited and unpublished by an admin', async () => {
  const created = await request(app)
    .post('/api/admin/destinations')
    .set(auth(adminToken))
    .send({
      name: 'Admin New Place',
      state: 'Kerala',
      description: 'A destination created through the admin console test.',
      avgCostPerDayINR: 1800,
      published: true,
    });
  assert.equal(created.status, 201, created.text);
  assert.equal(created.body.data.slug, 'admin-new-place');

  const duplicate = await request(app)
    .post('/api/admin/destinations')
    .set(auth(adminToken))
    .send({
      name: 'Admin New Place',
      state: 'Kerala',
      description: 'A second destination with the same name for the test.',
    });
  assert.equal(duplicate.status, 201, duplicate.text);
  assert.equal(duplicate.body.data.slug, 'admin-new-place-2');

  const updated = await request(app)
    .put(`/api/admin/destinations/${created.body.data._id}`)
    .set(auth(adminToken))
    .send({ name: 'Admin Renamed Place', avgCostPerDayINR: 2100 });
  assert.equal(updated.status, 200, updated.text);
  assert.equal(updated.body.data.slug, 'admin-renamed-place');
  assert.equal(updated.body.data.avgCostPerDayINR, 2100);

  const off = await request(app)
    .put(`/api/admin/destinations/${created.body.data._id}/published`)
    .set(auth(adminToken))
    .send({ published: false });
  assert.equal(off.status, 200, off.text);
  assert.equal(off.body.data.published, false);

  const publicList = await request(app).get('/api/destinations?limit=50');
  assert.ok(!publicList.body.data.some((item) => item._id === created.body.data._id));
  const publicDetail = await request(app).get(`/api/destinations/${created.body.data.slug}`);
  assert.equal(publicDetail.status, 404);

  const back = await request(app)
    .put(`/api/admin/destinations/${created.body.data._id}/published`)
    .set(auth(adminToken))
    .send({ published: true });
  assert.equal(back.status, 200, back.text);
  const visible = await request(app).get(`/api/destinations/${updated.body.data.slug}`);
  assert.equal(visible.status, 200);

  await request(app)
    .delete(`/api/admin/destinations/${created.body.data._id}`)
    .set(auth(adminToken))
    .expect(200);
  await request(app)
    .delete(`/api/admin/destinations/${duplicate.body.data._id}`)
    .set(auth(adminToken))
    .expect(200);
});

test('a destination in a package cannot be deleted', async () => {
  const res = await request(app)
    .delete(`/api/admin/destinations/${destination._id}`)
    .set(auth(adminToken));
  assert.equal(res.status, 409);
  assert.match(res.body.message, /package/i);
});

test('packages can be created, edited and unpublished by an admin', async () => {
  const created = await request(app)
    .post('/api/admin/packages')
    .set(auth(adminToken))
    .send({
      title: 'Admin Console Package',
      description: 'A package created through the admin console test.',
      durationDays: 4,
      priceINR: 9000,
      destinations: [destination._id],
      active: true,
    });
  assert.equal(created.status, 201, created.text);
  assert.equal(created.body.data.slug, 'admin-console-package');

  const updated = await request(app)
    .put(`/api/admin/packages/${created.body.data._id}`)
    .set(auth(adminToken))
    .send({ priceINR: 9500, itinerary: [{ day: 1, title: 'Arrival' }] });
  assert.equal(updated.status, 200, updated.text);
  assert.equal(updated.body.data.priceINR, 9500);
  assert.equal(updated.body.data.itinerary.length, 1);

  const off = await request(app)
    .put(`/api/admin/packages/${created.body.data._id}/active`)
    .set(auth(adminToken))
    .send({ active: false });
  assert.equal(off.status, 200, off.text);
  assert.equal(off.body.data.active, false);

  const listed = await request(app).get('/api/admin/packages?search=Admin Console').set(auth(adminToken));
  assert.equal(listed.body.count, undefined);
  assert.ok(listed.body.data.some((item) => item._id === created.body.data._id));

  await request(app)
    .delete(`/api/admin/packages/${created.body.data._id}`)
    .set(auth(adminToken))
    .expect(200);
});

test('a package with bookings cannot be deleted', async () => {
  const res = await request(app)
    .delete(`/api/admin/packages/${pkg._id}`)
    .set(auth(adminToken));
  assert.equal(res.status, 409);
  assert.match(res.body.message, /booking/i);
});

test('admin can filter bookings, change status and export CSV', async () => {
  const listed = await request(app)
    .get('/api/admin/bookings?status=pending&search=Admin Test')
    .set(auth(adminToken));
  assert.equal(listed.status, 200, listed.text);
  assert.equal(listed.body.pagination.total, 1);
  assert.equal(listed.body.data[0].itemName, 'Admin Test Package');

  const changed = await request(app)
    .patch(`/api/admin/bookings/${booking._id}/status`)
    .set(auth(adminToken))
    .send({ status: 'confirmed', note: 'Verified by admin test.' });
  assert.equal(changed.status, 200, changed.text);
  assert.equal(changed.body.data.status, 'confirmed');
  assert.equal(changed.body.data.statusHistory.at(-1).status, 'confirmed');

  const invalid = await request(app)
    .patch(`/api/admin/bookings/${booking._id}/status`)
    .set(auth(adminToken))
    .send({ status: 'shipped' });
  assert.equal(invalid.status, 400);

  const csv = await request(app)
    .get('/api/admin/bookings/export?status=confirmed')
    .set(auth(adminToken));
  assert.equal(csv.status, 200);
  assert.match(csv.headers['content-type'], /text\/csv/);
  assert.match(csv.headers['content-disposition'], /bookings\.csv/);
  assert.ok(csv.text.startsWith('\uFEFFBooking ID,Type,Item'));
  assert.match(csv.text, /Admin Test Package/);
  assert.match(csv.text, /confirmed/);

  const empty = await request(app)
    .get('/api/admin/bookings/export?status=completed')
    .set(auth(adminToken));
  assert.equal(empty.text.trim().split('\r\n').length, 1, 'only the header when nothing matches');
});

test('admin can search users, change roles and block accounts', async () => {
  const found = await request(app)
    .get('/api/admin/users?search=Provider Person')
    .set(auth(adminToken));
  assert.equal(found.status, 200, found.text);
  assert.equal(found.body.pagination.total, 1);

  const promoted = await request(app)
    .put(`/api/admin/users/${traveler.user._id}/role`)
    .set(auth(adminToken))
    .send({ role: 'provider' });
  assert.equal(promoted.status, 200, promoted.text);
  assert.equal(promoted.body.data.role, 'provider');

  await request(app)
    .put(`/api/admin/users/${traveler.user._id}/role`)
    .set(auth(adminToken))
    .send({ role: 'traveler' })
    .expect(200);

  const selfRole = await request(app)
    .put(`/api/admin/users/${admin.user._id}/role`)
    .set(auth(adminToken))
    .send({ role: 'traveler' });
  assert.equal(selfRole.status, 400);

  const selfBlock = await request(app)
    .put(`/api/admin/users/${admin.user._id}/blocked`)
    .set(auth(adminToken))
    .send({ blocked: true });
  assert.equal(selfBlock.status, 400);

  const blocked = await request(app)
    .put(`/api/admin/users/${traveler.user._id}/blocked`)
    .set(auth(adminToken))
    .send({ blocked: true });
  assert.equal(blocked.status, 200, blocked.text);
  assert.equal(blocked.body.data.blocked, true);

  const denied = await request(app).get('/api/bookings/mine').set(auth(travelerToken));
  assert.equal(denied.status, 403);
  assert.match(denied.body.message, /blocked/i);

  await request(app)
    .put(`/api/admin/users/${traveler.user._id}/blocked`)
    .set(auth(adminToken))
    .send({ blocked: false })
    .expect(200);

  await request(app).get('/api/bookings/mine').set(auth(travelerToken)).expect(200);
});

test('admin can filter reviews by sentiment, hide them and delete them', async () => {
  const listed = await request(app)
    .get('/api/admin/reviews?sentiment=negative')
    .set(auth(adminToken));
  assert.equal(listed.status, 200, listed.text);
  assert.ok(listed.body.data.some((item) => item._id === String(review._id)));

  const hidden = await request(app)
    .put(`/api/admin/reviews/${review._id}/hidden`)
    .set(auth(adminToken))
    .send({ hidden: true });
  assert.equal(hidden.status, 200, hidden.text);
  assert.equal(hidden.body.data.hidden, true);

  const publicReviews = await request(app).get(`/api/reviews?itemType=destination&itemId=${destination._id}`);
  assert.equal(publicReviews.status, 200, publicReviews.text);
  assert.ok(!publicReviews.body.data.some((item) => item._id === String(review._id)));

  const moderationList = await request(app)
    .get(`/api/admin/reviews?hidden=true&search=${encodeURIComponent('Traveller Person')}`)
    .set(auth(adminToken));
  assert.ok(moderationList.body.data.some((item) => item._id === String(review._id)));

  await request(app)
    .delete(`/api/admin/reviews/${review._id}`)
    .set(auth(adminToken))
    .expect(200);
  assert.equal(await Review.countDocuments(), 0);
});

test('admin can search and moderate businesses', async () => {
  const business = await request(app)
    .post('/api/businesses')
    .set(auth(provider.token))
    .send({
      name: 'Admin Test Guide',
      type: 'guide',
      destination: destination._id,
      destinationName: destination.name,
      description: 'A guide created only for the admin test suite.',
      guideFeeINR: 1500,
    });
  assert.equal(business.status, 201, business.text);

  const pending = await request(app)
    .get('/api/admin/businesses?status=pending&search=Admin Test Guide')
    .set(auth(adminToken));
  assert.equal(pending.status, 200, pending.text);
  assert.equal(pending.body.pagination.total, 1);

  const approved = await request(app)
    .put(`/api/admin/businesses/${business.body.data._id}/status`)
    .set(auth(adminToken))
    .send({ status: 'approved' });
  assert.equal(approved.status, 200, approved.text);
  assert.equal(approved.body.data.status, 'approved');
});

test('every admin mutation is written to the activity log', async () => {
  const res = await request(app).get('/api/admin/activity?limit=50').set(auth(adminToken));
  assert.equal(res.status, 200, res.text);

  const actions = res.body.data.map((entry) => entry.action);
  for (const action of [
    'destination.create',
    'destination.update',
    'destination.unpublish',
    'destination.publish',
    'destination.delete',
    'package.create',
    'package.update',
    'package.unpublish',
    'package.delete',
    'booking.status',
    'user.role',
    'user.block',
    'user.unblock',
    'review.hide',
    'review.delete',
    'business.status',
  ]) {
    assert.ok(actions.includes(action), `missing activity entry for ${action}`);
  }

  const entry = res.body.data.find((row) => row.action === 'booking.status');
  assert.equal(entry.actorName, 'Admin Person');
  assert.equal(entry.targetLabel, 'Admin Test Package');
  assert.equal(entry.detail, 'pending -> confirmed');

  const filtered = await request(app)
    .get('/api/admin/activity?targetType=review')
    .set(auth(adminToken));
  assert.ok(filtered.body.data.every((row) => row.targetType === 'review'));

  assert.equal(await AdminActivity.countDocuments(), actionsBetween(res.body.data));
});

// activity rows are append-only, so the count must equal the listing total
function actionsBetween(rows) {
  return rows.length;
}
