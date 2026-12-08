/**
 * Integration tests for trip sharing and QR-code links.
 *
 * These tests use a real MongoDB instance (the local one by default) and a
 * separate database, so they exercise the real Express routes, Mongoose
 * schema validation and authentication middleware.
 *
 * Run with: npm test   (from the server folder)
 * Override the database with TEST_MONGO_URI if needed.
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'share-test-secret-key-please-change';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.SHARE_BASE_URL = 'http://localhost:5173';
process.env.MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra_share_test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../server');
const Trip = require('../models/Trip');

let owner;
let otherUser;
let tripId;
let share;

async function register(name, email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'Password123!' });
  assert.equal(res.status, 201, res.text);
  return { token: res.body.token, user: res.body.user };
}

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();

  owner = await register('Share Owner', `share-owner-${Date.now()}@example.test`);
  otherUser = await register('Other Traveler', `share-other-${Date.now()}@example.test`);

  const res = await request(app)
    .post('/api/trips')
    .set('Authorization', `Bearer ${owner.token}`)
    .send({
      destinationName: 'Jaipur',
      title: 'Three days in Jaipur',
      travelers: 2,
      budgetTier: 'moderate',
      estimatedTotalCostINR: 18000,
      interests: ['History', 'Food'],
      travelStyle: 'friends',
      itinerary: [
        {
          day: 1,
          morning: { title: 'Amber Fort', description: 'Early visit', cost: 500 },
          afternoon: { title: 'City Palace', description: 'Museum', cost: 700 },
          evening: { title: 'Old bazaar walk', description: 'Street food', cost: 400 },
        },
        {
          day: 2,
          morning: { title: 'Hawa Mahal', description: 'Photo stop', cost: 200 },
          afternoon: { title: 'Jantar Mantar', description: 'Observatory', cost: 200 },
          evening: { title: 'Rooftop dinner', description: 'Local thali', cost: 900 },
        },
      ],
    });
  assert.equal(res.status, 201, res.text);
  tripId = res.body.data._id;
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('share settings require authentication', async () => {
  const res = await request(app).get(`/api/trips/${tripId}/share`);
  assert.equal(res.status, 401);
});

test('owner can enable sharing and receives a unique link and QR path', async () => {
  const res = await request(app)
    .put(`/api/trips/${tripId}/share`)
    .set('Authorization', `Bearer ${owner.token}`)
    .send({ enabled: true, visibility: 'link' });

  assert.equal(res.status, 200, res.text);
  share = res.body.data;
  assert.equal(share.enabled, true);
  assert.equal(share.visibility, 'link');
  assert.match(share.token, /^[A-Za-z0-9_-]{20,128}$/);
  assert.equal(share.shareUrl, `http://localhost:5173/shared/trip/${share.token}`);
  assert.equal(share.qrPath, `/shared/trips/${share.token}/qr.png`);
});

test('a share link opens the correctly associated read-only trip', async () => {
  const res = await request(app).get(`/api/shared/trips/${share.token}`);
  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.data.trip.title, 'Three days in Jaipur');
  assert.equal(res.body.data.trip.itinerary.length, 2);
  assert.equal(res.body.data.sharing.visibility, 'link');
});

test('public payload omits the owner id, email and share token', async () => {
  const res = await request(app).get(`/api/shared/trips/${share.token}`);
  const body = JSON.stringify(res.body);
  assert.equal(res.body.data.trip.user, undefined);
  assert.equal(res.body.data.trip.shareToken, undefined);
  assert.ok(!body.includes(owner.user.email));
  assert.ok(!body.includes(owner.user._id));
});

test('a QR PNG is generated for an active share', async () => {
  const res = await request(app)
    .get(`/api/shared/trips/${share.token}/qr.png?size=256`)
    .buffer(true)
    .parse((response, callback) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => callback(null, Buffer.concat(chunks)));
    });

  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /^image\/png/);
  assert.equal(res.headers['cache-control'], 'no-store');
  const png = res.body;
  assert.ok(Buffer.isBuffer(png));
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.ok(png.length > 100);
});

test('a private share is hidden from anonymous visitors but visible to its owner', async () => {
  const updated = await request(app)
    .put(`/api/trips/${tripId}/share`)
    .set('Authorization', `Bearer ${owner.token}`)
    .send({ visibility: 'private' });
  assert.equal(updated.status, 200, updated.text);
  assert.equal(updated.body.data.visibility, 'private');

  const anonymous = await request(app).get(`/api/shared/trips/${share.token}`);
  assert.equal(anonymous.status, 404);

  const anonymousQr = await request(app).get(`/api/shared/trips/${share.token}/qr.png`);
  assert.equal(anonymousQr.status, 404);

  const otherView = await request(app)
    .get(`/api/shared/trips/${share.token}`)
    .set('Authorization', `Bearer ${otherUser.token}`);
  assert.equal(otherView.status, 404);

  const ownerView = await request(app)
    .get(`/api/shared/trips/${share.token}`)
    .set('Authorization', `Bearer ${owner.token}`);
  assert.equal(ownerView.status, 200, ownerView.text);
  assert.equal(ownerView.body.data.sharing.visibility, 'private');
});

test('another traveler cannot read or change someone else’s share settings', async () => {
  const read = await request(app)
    .get(`/api/trips/${tripId}/share`)
    .set('Authorization', `Bearer ${otherUser.token}`);
  assert.equal(read.status, 403);

  const write = await request(app)
    .put(`/api/trips/${tripId}/share`)
    .set('Authorization', `Bearer ${otherUser.token}`)
    .send({ enabled: true, visibility: 'link' });
  assert.equal(write.status, 403);
});

test('regenerating the link revokes the previous token', async () => {
  // Return to a public link first.
  await request(app)
    .put(`/api/trips/${tripId}/share`)
    .set('Authorization', `Bearer ${owner.token}`)
    .send({ enabled: true, visibility: 'link' });

  const oldToken = share.token;
  const res = await request(app)
    .post(`/api/trips/${tripId}/share/regenerate`)
    .set('Authorization', `Bearer ${owner.token}`);
  assert.equal(res.status, 200, res.text);
  const newToken = res.body.data.token;
  assert.notEqual(newToken, oldToken);

  const oldLink = await request(app).get(`/api/shared/trips/${oldToken}`);
  assert.equal(oldLink.status, 404);

  const newLink = await request(app).get(`/api/shared/trips/${newToken}`);
  assert.equal(newLink.status, 200, newLink.text);

  share = res.body.data;
});

test('disabling sharing revokes the link and the QR code', async () => {
  const res = await request(app)
    .put(`/api/trips/${tripId}/share`)
    .set('Authorization', `Bearer ${owner.token}`)
    .send({ enabled: false });
  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.data.enabled, false);
  assert.equal(res.body.data.token, null);

  const link = await request(app).get(`/api/shared/trips/${share.token}`);
  assert.equal(link.status, 404);

  const qr = await request(app).get(`/api/shared/trips/${share.token}/qr.png`);
  assert.equal(qr.status, 404);
});

test('trip updates cannot mass-assign the owner or sharing state', async () => {
  const res = await request(app)
    .put(`/api/trips/${tripId}`)
    .set('Authorization', `Bearer ${owner.token}`)
    .send({
      title: 'Updated title only',
      user: otherUser.user._id,
      shareEnabled: true,
      shareToken: 'attacker-supplied-token',
      shareVisibility: 'link',
    });

  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.data.title, 'Updated title only');

  const trip = await Trip.findById(tripId);
  assert.equal(String(trip.user), owner.user._id);
  assert.equal(trip.shareEnabled, false);
  assert.equal(trip.shareVisibility, 'private');
  assert.equal(trip.shareToken, undefined);
});
