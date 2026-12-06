process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'security-test-secret-key-please-change';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra_security_test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../server');
const User = require('../models/User');
const Destination = require('../models/Destination');
const generateToken = require('../utils/generateToken');

let provider;
let otherProvider;
let admin;
let destination;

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

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();

  provider = await register('Security Provider', 'provider');
  otherProvider = await register('Other Provider', 'provider');
  admin = await register('Security Admin', 'admin');

  destination = await Destination.create({
    name: 'Security Test Fort',
    slug: `security-test-fort-${Date.now()}`,
    state: 'Rajasthan',
    description: 'A destination created only for the security test suite.',
    avgCostPerDayINR: 2000,
    bestSeason: ['winter'],
  });
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

test('provider cannot set owner, status, verification or counters when creating a listing', async () => {
  const res = await request(app)
    .post('/api/businesses')
    .set(auth(provider.token))
    .send({
      name: 'Security Test Guide',
      type: 'guide',
      destination: destination._id,
      destinationName: destination.name,
      description: 'A guide created only for the security test suite.',
      guideFeeINR: 1500,
      owner: admin.user._id,
      status: 'approved',
      verified: true,
      rating: 1,
      reviewCount: 99,
      analytics: { views: 9999, inquiriesCount: 42 },
    });

  assert.equal(res.status, 201, res.text);
  const created = res.body.data;
  assert.equal(created.name, 'Security Test Guide');
  assert.equal(created.owner, String(provider.user._id));
  assert.equal(created.status, 'pending');
  assert.equal(created.verified, false);
  assert.equal(created.reviewCount, 0);
  assert.equal(created.rating, 4.5);
  assert.equal(created.analytics.views, 0);
  assert.equal(created.analytics.inquiriesCount, 0);
});

test('provider cannot change moderation fields on an existing listing', async () => {
  const created = await request(app)
    .post('/api/businesses')
    .set(auth(provider.token))
    .send({
      name: 'Security Update Guide',
      type: 'guide',
      destination: destination._id,
      destinationName: destination.name,
    });
  assert.equal(created.status, 201, created.text);
  const id = created.body.data._id;

  const res = await request(app)
    .put(`/api/businesses/${id}`)
    .set(auth(provider.token))
    .send({
      name: 'Security Update Guide Renamed',
      owner: admin.user._id,
      status: 'approved',
      verified: true,
      rating: 5,
      reviewCount: 100,
      analytics: { views: 5000 },
    });

  assert.equal(res.status, 200, res.text);
  const updated = res.body.data;
  assert.equal(updated.name, 'Security Update Guide Renamed');
  assert.equal(updated.owner, String(provider.user._id));
  assert.equal(updated.status, 'pending');
  assert.equal(updated.verified, false);
  assert.equal(updated.reviewCount, 0);
  assert.equal(updated.rating, 4.5);
  assert.equal(updated.analytics.views, 0);
});

test('provider cannot edit another provider listing', async () => {
  const created = await request(app)
    .post('/api/businesses')
    .set(auth(provider.token))
    .send({
      name: 'Owned By Security Provider',
      type: 'guide',
      destination: destination._id,
      destinationName: destination.name,
    });
  assert.equal(created.status, 201, created.text);

  const res = await request(app)
    .put(`/api/businesses/${created.body.data._id}`)
    .set(auth(otherProvider.token))
    .send({ name: 'Hijacked Listing' });

  assert.equal(res.status, 403, res.text);
});

test('listing with an unknown destination is rejected', async () => {
  const res = await request(app)
    .post('/api/businesses')
    .set(auth(provider.token))
    .send({
      name: 'Nowhere Guide',
      type: 'guide',
      destination: new mongoose.Types.ObjectId(),
      destinationName: 'Nowhere',
    });

  assert.equal(res.status, 400, res.text);
});

test('review targets must exist and be a valid id', async () => {
  const missing = await request(app)
    .post('/api/reviews')
    .set(auth(provider.token))
    .send({
      itemType: 'destination',
      itemId: new mongoose.Types.ObjectId(),
      rating: 5,
      comment: 'This destination does not exist.',
    });
  assert.equal(missing.status, 404, missing.text);

  const malformed = await request(app)
    .post('/api/reviews')
    .set(auth(provider.token))
    .send({ itemType: 'destination', itemId: 'not-an-id', rating: 5, comment: 'Malformed target.' });
  assert.equal(malformed.status, 400, malformed.text);
});

test('review ratings outside 1-5 are rejected', async () => {
  for (const rating of [0, 9, 'five']) {
    const res = await request(app)
      .post('/api/reviews')
      .set(auth(provider.token))
      .send({ itemType: 'destination', itemId: destination._id, rating, comment: 'Out of range rating.' });
    assert.equal(res.status, 400, `${rating}: ${res.text}`);
  }
});
