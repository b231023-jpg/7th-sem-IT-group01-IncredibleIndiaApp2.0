process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'trip-tools-test-secret-please-change';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra_trip_tools_test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../server');
const User = require('../models/User');
const Trip = require('../models/Trip');
const generateToken = require('../utils/generateToken');

let owner;
let stranger;
let trip;

const auth = (who) => ({ Authorization: `Bearer ${who.token}` });

async function register(name) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email: `${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}@example.test`, password: 'Password123!' });
  assert.equal(res.status, 201, res.text);
  const user = await User.findById(res.body.user._id);
  return { user, token: generateToken(user._id, user.role) };
}

async function participantsOf() {
  const res = await request(app).get(`/api/trips/${trip._id}/budget`).set(auth(owner));
  assert.equal(res.status, 200, res.text);
  return res.body.data.participants;
}

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();

  owner = await register('Trip Owner');
  stranger = await register('Trip Stranger');

  const res = await request(app)
    .post('/api/trips')
    .set(auth(owner))
    .send({
      destinationName: 'Jaipur',
      title: 'Jaipur Long Weekend',
      travelers: 3,
      startDate: '2027-01-08',
      endDate: '2027-01-10',
      itinerary: [
        { day: 1, morning: { title: 'City Palace' }, localTip: 'Go early.' },
        { day: 2, morning: { title: 'Amber Fort' }, localTip: 'Hire a guide.' },
        { day: 3, morning: { title: 'Bazaar walk' }, localTip: 'Bargain politely.' },
      ],
    });
  assert.equal(res.status, 201, res.text);
  trip = res.body.data;
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('only the owner can read the budget or change planning tools', async () => {
  assert.equal((await request(app).get(`/api/trips/${trip._id}/budget`).set(auth(stranger))).status, 403);
  assert.equal((await request(app).put(`/api/trips/${trip._id}/participants`).set(auth(stranger)).send({ participants: ['X'] })).status, 403);
  assert.equal((await request(app).put(`/api/trips/${trip._id}/packing`).set(auth(stranger)).send({ items: ['X'] })).status, 403);
  assert.equal((await request(app).put(`/api/trips/${trip._id}/itinerary/order`).set(auth(stranger)).send({ order: [2, 1, 3] })).status, 403);
});

test('participants are validated and kept unique', async () => {
  const duplicate = await request(app)
    .put(`/api/trips/${trip._id}/participants`)
    .set(auth(owner))
    .send({ participants: ['Asha', 'asha'] });
  assert.equal(duplicate.status, 400);

  const bad = await request(app)
    .put(`/api/trips/${trip._id}/participants`)
    .set(auth(owner))
    .send({ participants: 'Asha' });
  assert.equal(bad.status, 400);

  const ok = await request(app)
    .put(`/api/trips/${trip._id}/participants`)
    .set(auth(owner))
    .send({ participants: [' Asha ', 'Ravi', 'Meera'] });
  assert.equal(ok.status, 200, ok.text);
  const participants = ok.body.data.participants;
  assert.deepEqual(participants.map((participant) => participant.name), ['Asha', 'Ravi', 'Meera']);
  assert.equal(new Set(participants.map((participant) => participant.id)).size, 3);
});

test('expenses split equally and produce minimal settlements', async () => {
  const [asha, ravi, meera] = await participantsOf();

  const first = await request(app)
    .post(`/api/trips/${trip._id}/expenses`)
    .set(auth(owner))
    .send({ description: 'Hotel', amountINR: 3000, paidBy: asha.id });
  assert.equal(first.status, 201, first.text);
  assert.equal(first.body.data.totalSpent, 3000);

  const second = await request(app)
    .post(`/api/trips/${trip._id}/expenses`)
    .set(auth(owner))
    .send({ description: 'Dinner', amountINR: 1200, paidBy: ravi.id, sharedWith: [ravi.id, meera.id] });
  assert.equal(second.status, 201, second.text);

  const budget = second.body.data;
  assert.equal(budget.totalSpent, 4200);
  assert.equal(budget.expenses.length, 2);

  const balance = (participant) => budget.balances.find((entry) => entry.id === participant.id).balance;
  assert.equal(balance(asha), 2000);
  assert.equal(balance(ravi), -400);
  assert.equal(balance(meera), -1600);

  // Every transfer points from a debtor to a creditor and the totals match.
  assert.ok(budget.settlements.length <= 2, 'at most participants - 1 transfers');
  const moved = budget.settlements.reduce((sum, entry) => sum + entry.amountINR, 0);
  assert.equal(moved, 2000);
  for (const entry of budget.settlements) {
    assert.ok(entry.amountINR > 0);
    assert.equal(budget.balances.find((row) => row.id === entry.fromId).balance < 0, true);
    assert.equal(budget.balances.find((row) => row.id === entry.toId).balance > 0, true);
  }
  assert.deepEqual(
    budget.settlements.map((entry) => `${entry.from}->${entry.to}`).sort(),
    ['Meera->Asha', 'Ravi->Asha']
  );

  // Expense validation.
  const noPayer = await request(app)
    .post(`/api/trips/${trip._id}/expenses`)
    .set(auth(owner))
    .send({ description: 'Taxi', amountINR: 500, paidBy: '651111111111111111111111' });
  assert.equal(noPayer.status, 400);

  const badShare = await request(app)
    .post(`/api/trips/${trip._id}/expenses`)
    .set(auth(owner))
    .send({ description: 'Taxi', amountINR: 500, paidBy: asha.id, sharedWith: ['651111111111111111111111'] });
  assert.equal(badShare.status, 400);

  const badAmount = await request(app)
    .post(`/api/trips/${trip._id}/expenses`)
    .set(auth(owner))
    .send({ description: 'Taxi', amountINR: 0, paidBy: asha.id });
  assert.equal(badAmount.status, 400);

  // Deleting recomputes the split.
  const deleted = await request(app)
    .delete(`/api/trips/${trip._id}/expenses/${budget.expenses.find((expense) => expense.description === 'Dinner').id}`)
    .set(auth(owner));
  assert.equal(deleted.status, 200, deleted.text);
  assert.equal(deleted.body.data.totalSpent, 3000);
  assert.equal(deleted.body.data.settlements.length, 2);
});

test('removing a participant drops their expenses and shared references', async () => {
  const [asha, ravi] = await participantsOf();

  const removed = await request(app)
    .put(`/api/trips/${trip._id}/participants`)
    .set(auth(owner))
    .send({ participants: ['Asha', 'Ravi'] });
  assert.equal(removed.status, 200, removed.text);
  assert.deepEqual(removed.body.data.participants.map((participant) => participant.name), ['Asha', 'Ravi']);
  assert.equal(removed.body.data.participants.find((participant) => participant.name === 'Asha').id, asha.id);
  assert.deepEqual(removed.body.data.expenses.map((expense) => expense.description), ['Hotel']);
  assert.ok(!removed.body.data.balances.some((entry) => entry.name === 'Meera'));
});

test('packing checklist trims, de-duplicates and persists the checked state', async () => {
  const res = await request(app)
    .put(`/api/trips/${trip._id}/packing`)
    .set(auth(owner))
    .send({
      items: [
        { label: ' Passport ', checked: true },
        'Sunscreen',
        'passport',
        '',
        '  ',
        { label: 'Charger', checked: false },
      ],
    });
  assert.equal(res.status, 200, res.text);
  assert.deepEqual(res.body.data.map((item) => item.label), ['Passport', 'Sunscreen', 'Charger']);
  assert.deepEqual(res.body.data.map((item) => item.checked), [true, false, false]);
  assert.equal(res.body.data.length, 3);

  const stored = await Trip.findById(trip._id).lean();
  assert.deepEqual(stored.packingList.map((item) => item.label), ['Passport', 'Sunscreen', 'Charger']);

  const invalid = await request(app)
    .put(`/api/trips/${trip._id}/packing`)
    .set(auth(owner))
    .send({ items: 'Passport' });
  assert.equal(invalid.status, 400);
});

test('dragging itinerary days persists the new order and renumbers days', async () => {
  const reordered = await request(app)
    .put(`/api/trips/${trip._id}/itinerary/order`)
    .set(auth(owner))
    .send({ order: [3, 1, 2] });
  assert.equal(reordered.status, 200, reordered.text);
  assert.deepEqual(reordered.body.data.itinerary.map((day) => day.day), [1, 2, 3]);
  assert.deepEqual(
    reordered.body.data.itinerary.map((day) => day.morning.title),
    ['Bazaar walk', 'City Palace', 'Amber Fort']
  );
  assert.equal(reordered.body.data.itinerary[0].localTip, 'Bargain politely.');

  // Reloading the trip keeps the saved order (survives refresh).
  const reloaded = await request(app).get(`/api/trips/${trip._id}`).set(auth(owner));
  assert.deepEqual(
    reloaded.body.data.itinerary.map((day) => day.morning.title),
    ['Bazaar walk', 'City Palace', 'Amber Fort']
  );

  for (const order of [[1, 2], [1, 1, 2], [4, 1, 2], 'nope']) {
    const bad = await request(app)
      .put(`/api/trips/${trip._id}/itinerary/order`)
      .set(auth(owner))
      .send({ order });
    assert.equal(bad.status, 400, `order ${JSON.stringify(order)} should be rejected`);
  }
});

test('the public shared trip still shows the saved itinerary order', async () => {
  const shared = await request(app)
    .put(`/api/trips/${trip._id}/share`)
    .set(auth(owner))
    .send({ enabled: true, visibility: 'link' });
  assert.equal(shared.status, 200, shared.text);
  const token = shared.body.data.token;

  const res = await request(app).get(`/api/shared/trips/${token}`);
  assert.equal(res.status, 200, res.text);
  assert.deepEqual(
    res.body.data.trip.itinerary.map((day) => day.morning.title),
    ['Bazaar walk', 'City Palace', 'Amber Fort']
  );
  assert.equal(res.body.data.trip.participants, undefined);
  assert.equal(res.body.data.trip.expenses, undefined);
});
