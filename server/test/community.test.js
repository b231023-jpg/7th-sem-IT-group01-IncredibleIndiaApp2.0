process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'community-test-secret-key-please-change';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra_community_test';
process.env.COMMUNITY_REPORT_HIDE_THRESHOLD = '3';
// The suite creates many posts as brand-new accounts, so the global new-account
// limits are raised here; the rate-limit test temporarily lowers them.
process.env.COMMUNITY_NEW_POSTS_PER_HOUR = '200';
process.env.COMMUNITY_NEW_COMMENTS_PER_HOUR = '500';
process.env.COMMUNITY_NEW_VOTES_PER_MINUTE = '500';
process.env.COMMUNITY_NEW_LINKS_PER_POST = '5';
process.env.COMMUNITY_NEW_LINKS_PER_COMMENT = '3';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const sharp = require('sharp');

const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'community-uploads-'));
process.env.COMMUNITY_UPLOAD_DIR = uploadDir;

const app = require('../server');
const Board = require('../models/Board');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Vote = require('../models/Vote');
const { Report } = require('../models/Report');
const CommunityUpload = require('../models/CommunityUpload');
const SavedItem = require('../models/SavedItem');
const AdminActivity = require('../models/AdminActivity');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const auth = (token) => ({ Authorization: `Bearer ${token}` });

let admin;
let alice;
let bob;
let carol;
let dave;
let boards;

let postCounter = 0;
function uniqueTitle(prefix = 'A community test post') {
  postCounter += 1;
  return `${prefix} ${Date.now()} ${postCounter}`;
}

async function register(name, role = 'traveler') {
  const email = `${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2, 8)}@example.test`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password: 'Password123!' });
  assert.equal(res.status, 201, res.text);
  const user = role === 'traveler'
    ? await User.findById(res.body.user._id)
    : await User.findByIdAndUpdate(res.body.user._id, { role }, { new: true });
  return { user, token: res.body.token };
}

function createPost(token, overrides = {}) {
  return request(app)
    .post('/api/community/posts')
    .set(auth(token))
    .send({
      boardSlug: 'rajasthan',
      type: 'story',
      title: uniqueTitle(),
      body: 'We travelled slowly and learned to ask about opening times before leaving.',
      language: 'en',
      ...overrides,
    });
}

before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await mongoose.connection.dropDatabase();
  // Wait for unique (vote/report) and text indexes before relying on them.
  await Promise.all([Board.init(), Post.init(), Comment.init(), Vote.init(), Report.init()]);

  admin = await register('Moderator Person', 'admin');
  alice = await register('Alice Traveller');
  bob = await register('Bob Traveller');
  carol = await register('Carol Traveller');
  dave = await register('Dave Traveller');

  boards = await Board.insertMany([
    {
      slug: 'rajasthan',
      name: 'Rajasthan',
      kind: 'state',
      description: 'Travel in Rajasthan',
      rules: ['Keep it about Rajasthan'],
      postsCount: 0,
    },
    {
      slug: 'food',
      name: 'Food',
      kind: 'theme',
      description: 'Regional food',
      rules: ['Describe the dish'],
      postsCount: 0,
    },
  ]);
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  // Windows can still hold a sharp file handle for a moment; cleanup must not
  // turn a passing run into a failure.
  try {
    fs.rmSync(uploadDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch {
    // The temp folder is outside the repository; leaving it is harmless.
  }
});

test('guests can read boards and the feed, but cannot write', async () => {
  const boardRes = await request(app).get('/api/community/boards');
  assert.equal(boardRes.status, 200);
  assert.equal(boardRes.body.count, 2);

  const detail = await request(app).get('/api/community/boards/rajasthan');
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.name, 'Rajasthan');

  const feed = await request(app).get('/api/community/posts');
  assert.equal(feed.status, 200);
  assert.ok(Array.isArray(feed.body.data));

  const write = await request(app)
    .post('/api/community/posts')
    .send({ boardSlug: 'rajasthan', type: 'story', title: 'Guest post', body: 'Guests should not be able to write here.' });
  assert.equal(write.status, 401);
});

test('validation rejects bad types, boards, lengths, languages and banned words', async () => {
  const badType = await createPost(alice.token, { type: 'rant' });
  assert.equal(badType.status, 400);

  const badBoard = await createPost(alice.token, { boardSlug: 'atlantis' });
  assert.equal(badBoard.status, 400);

  const shortTitle = await createPost(alice.token, { title: 'Hi' });
  assert.equal(shortTitle.status, 400);

  const longTitle = await createPost(alice.token, { title: 'x'.repeat(151) });
  assert.equal(longTitle.status, 400);

  const shortBody = await createPost(alice.token, { body: 'Too short' });
  assert.equal(shortBody.status, 400);

  const badLanguage = await createPost(alice.token, { language: 'xx' });
  assert.equal(badLanguage.status, 400);

  const banned = await createPost(alice.token, { body: 'A post about a casino and how to win there.' });
  assert.equal(banned.status, 400);
  assert.match(banned.body.message, /not allowed/i);
});

test('posts work in every supported Indian language and are searchable', async () => {
  // `language` is a content language (hi, bn, ta…). MongoDB's text index must
  // not treat it as its own language override, or these posts cannot be saved.
  const hindi = await createPost(alice.token, {
    language: 'hi',
    title: 'यात्रा से पहले पैकिंग की सूची',
    body: 'पैकिंग की सूची बनाएँ और मौसम देखें। हल्का सामान ही रखें।',
  });
  assert.equal(hindi.status, 201, hindi.text);
  assert.equal(hindi.body.data.language, 'hi');

  const bengali = await createPost(bob.token, {
    language: 'bn',
    title: 'ট্রেনে পরিবারের সঙ্গে যাত্রা',
    body: 'বাচ্চার জন্য পানি আর হালকা চাদর সঙ্গে রাখুন।',
  });
  assert.equal(bengali.status, 201, bengali.text);

  const tamil = await createPost(carol.token, {
    language: 'ta',
    title: 'கேரளாவின் பின்னணி நீர்',
    body: 'விடியலில் படகுகள் அமைதியாக இருக்கும்.',
  });
  assert.equal(tamil.status, 201, tamil.text);

  const search = await request(app).get('/api/community/posts').query({ q: 'पैकिंग' });
  assert.equal(search.status, 200, search.text);
  assert.ok(search.body.data.some((post) => post.id === hindi.body.data.id));
});

test('mass assignment cannot set score, status, author or official flag', async () => {
  const res = await createPost(alice.token, {
    score: 9999,
    status: 'hidden',
    official: true,
    reportsCount: 99,
    hotScore: 99999,
    author: admin.user._id.toString(),
  });
  assert.equal(res.status, 201, res.text);
  assert.equal(res.body.data.score, 0);
  assert.equal(res.body.data.status, 'active');
  assert.equal(res.body.data.official, false);
  assert.equal(res.body.data.author.id, alice.user._id.toString());

  const stored = await Post.findById(res.body.data.id).lean();
  assert.equal(stored.score, 0);
  assert.equal(stored.status, 'active');
  assert.equal(stored.reportsCount, 0);
  assert.equal(String(stored.author), String(alice.user._id));
  assert.ok(stored.hotScore < 99999);
});

test('raw HTML is stripped and links are rendered with safe rel attributes', async () => {
  const res = await createPost(alice.token, {
    body: '<script>alert(1)</script> A safe paragraph about **packing light** and [a guide](https://example.com/guide).',
  });
  assert.equal(res.status, 201, res.text);
  assert.doesNotMatch(res.body.data.bodyHtml, /<script/i);
  assert.match(res.body.data.bodyHtml, /<strong>packing light<\/strong>/);
  assert.match(
    res.body.data.bodyHtml,
    /rel="noopener noreferrer nofollow ugc"/
  );
  assert.match(res.body.data.bodyHtml, /target="_blank"/);
});

test('only the author can edit or delete a post; edits mark editedAt and deletes are soft', async () => {
  const created = await createPost(alice.token);
  const id = created.body.data.id;

  const foreignEdit = await request(app)
    .put(`/api/community/posts/${id}`)
    .set(auth(bob.token))
    .send({ title: 'Hijacked title' });
  assert.equal(foreignEdit.status, 403);

  const foreignDelete = await request(app).delete(`/api/community/posts/${id}`).set(auth(bob.token));
  assert.equal(foreignDelete.status, 403);

  const edit = await request(app)
    .put(`/api/community/posts/${id}`)
    .set(auth(alice.token))
    .send({ title: 'An edited but honest title', score: 500 });
  assert.equal(edit.status, 200, edit.text);
  assert.equal(edit.body.data.title, 'An edited but honest title');
  assert.equal(edit.body.data.score, 0);
  assert.ok(edit.body.data.editedAt);

  const beforeCount = await Board.findOne({ slug: 'rajasthan' }).lean();
  const del = await request(app).delete(`/api/community/posts/${id}`).set(auth(alice.token));
  assert.equal(del.status, 200);

  const gone = await request(app).get(`/api/community/posts/${id}`);
  assert.equal(gone.status, 404);

  const stored = await Post.findById(id).lean();
  assert.equal(stored.status, 'removed');
  const afterCount = await Board.findOne({ slug: 'rajasthan' }).lean();
  assert.equal(afterCount.postsCount, Math.max(0, beforeCount.postsCount - 1));
});

test('upvotes toggle, are unique per user, and counts stay in step with votes', async () => {
  const created = await createPost(alice.token);
  const id = created.body.data.id;

  const first = await request(app).post(`/api/community/posts/${id}/vote`).set(auth(bob.token));
  assert.equal(first.status, 200, first.text);
  assert.equal(first.body.data.voted, true);
  assert.equal(first.body.data.score, 1);

  const second = await request(app).post(`/api/community/posts/${id}/vote`).set(auth(bob.token));
  assert.equal(second.status, 200);
  assert.equal(second.body.data.voted, false);
  assert.equal(second.body.data.score, 0);

  await request(app).post(`/api/community/posts/${id}/vote`).set(auth(bob.token));
  await request(app).post(`/api/community/posts/${id}/vote`).set(auth(carol.token));
  const votes = await Vote.countDocuments({ targetType: 'post', target: id });
  assert.equal(votes, 2);
  const stored = await Post.findById(id).lean();
  assert.equal(stored.score, 2);
  assert.equal(await Vote.countDocuments({ user: bob.user._id, targetType: 'post', target: id }), 1);

  const comment = await request(app)
    .post(`/api/community/posts/${id}/comments`)
    .set(auth(bob.token))
    .send({ body: 'A genuinely useful reply.' });
  assert.equal(comment.status, 201, comment.text);

  const voteComment = await request(app)
    .post(`/api/community/comments/${comment.body.data.id}/vote`)
    .set(auth(alice.token));
  assert.equal(voteComment.status, 200);
  assert.equal(voteComment.body.data.score, 1);
  const storedComment = await Comment.findById(comment.body.data.id).lean();
  assert.equal(storedComment.score, 1);
});

test('comments nest three levels and reject a fourth, wrong parents and bad bodies', async () => {
  const created = await createPost(alice.token);
  const postId = created.body.data.id;

  const one = await request(app)
    .post(`/api/community/posts/${postId}/comments`)
    .set(auth(bob.token))
    .send({ body: 'Top level question about the route.' });
  assert.equal(one.status, 201, one.text);

  const two = await request(app)
    .post(`/api/community/posts/${postId}/comments`)
    .set(auth(alice.token))
    .send({ body: 'First reply with an answer.', parentId: one.body.data.id });
  assert.equal(two.status, 201, two.text);
  assert.equal(two.body.data.depth, 2);

  const three = await request(app)
    .post(`/api/community/posts/${postId}/comments`)
    .set(auth(carol.token))
    .send({ body: 'Second reply adding detail.', parentId: two.body.data.id });
  assert.equal(three.status, 201, three.text);
  assert.equal(three.body.data.depth, 3);

  const four = await request(app)
    .post(`/api/community/posts/${postId}/comments`)
    .set(auth(dave.token))
    .send({ body: 'This one is too deep.', parentId: three.body.data.id });
  assert.equal(four.status, 400);

  const otherPost = await createPost(alice.token);
  const wrongParent = await request(app)
    .post(`/api/community/posts/${otherPost.body.data.id}/comments`)
    .set(auth(bob.token))
    .send({ body: 'A reply pointing at the wrong thread.', parentId: one.body.data.id });
  assert.equal(wrongParent.status, 404);

  const tree = await request(app).get(`/api/community/posts/${postId}/comments`);
  assert.equal(tree.status, 200);
  assert.equal(tree.body.data.length, 1);
  assert.equal(tree.body.data[0].replies[0].replies[0].depth, 3);
  assert.equal(tree.body.data[0].replies.length, 1);

  const short = await request(app)
    .post(`/api/community/posts/${postId}/comments`)
    .set(auth(bob.token))
    .send({ body: 'x' });
  assert.equal(short.status, 400);
});

test('three pending reports hide content; the author cannot self-report', async () => {
  const created = await createPost(alice.token);
  const id = created.body.data.id;

  const selfReport = await request(app)
    .post(`/api/community/posts/${id}/report`)
    .set(auth(alice.token))
    .send({ reason: 'spam' });
  assert.equal(selfReport.status, 400);

  const first = await request(app).post(`/api/community/posts/${id}/report`).set(auth(bob.token)).send({ reason: 'spam', details: 'Repeated link' });
  assert.equal(first.status, 201, first.text);
  assert.equal(first.body.data.hidden, false);

  const duplicate = await request(app).post(`/api/community/posts/${id}/report`).set(auth(bob.token)).send({ reason: 'spam' });
  assert.equal(duplicate.status, 409);

  await request(app).post(`/api/community/posts/${id}/report`).set(auth(carol.token)).send({ reason: 'misinformation' });
  const third = await request(app).post(`/api/community/posts/${id}/report`).set(auth(dave.token)).send({ reason: 'off-topic' });
  assert.equal(third.status, 201, third.text);
  assert.equal(third.body.data.hidden, true);

  const hidden = await request(app).get(`/api/community/posts/${id}`);
  assert.equal(hidden.status, 404);
  const stored = await Post.findById(id).lean();
  assert.equal(stored.status, 'hidden');
  assert.equal(await Report.countDocuments({ target: id, status: 'pending' }), 3);
});

test('admin moderation restores content, logs the action and blocks an author', async () => {
  const author = await register('Blocked Author');
  const created = await createPost(author.token);
  const id = created.body.data.id;

  await request(app).post(`/api/community/posts/${id}/report`).set(auth(bob.token)).send({ reason: 'harassment' });
  await request(app).post(`/api/community/posts/${id}/report`).set(auth(carol.token)).send({ reason: 'harassment' });
  await request(app).post(`/api/community/posts/${id}/report`).set(auth(dave.token)).send({ reason: 'harassment' });

  const queue = await request(app).get('/api/admin/community/moderation').set(auth(admin.token));
  assert.equal(queue.status, 200, queue.text);
  const item = queue.body.data.find((entry) => entry.targetId === id);
  assert.ok(item);
  assert.equal(item.reportsCount, 3);
  assert.equal(item.reports.length, 3);

  const restore = await request(app)
    .post('/api/admin/community/moderate')
    .set(auth(admin.token))
    .send({ targetType: 'post', targetId: id, action: 'restore' });
  assert.equal(restore.status, 200, restore.text);
  assert.equal(restore.body.data.status, 'active');

  const restored = await request(app).get(`/api/community/posts/${id}`);
  assert.equal(restored.status, 200);
  assert.equal(await Report.countDocuments({ target: id, status: 'pending' }), 0);
  assert.ok(await AdminActivity.findOne({ action: 'community.restore', targetId: id }).lean());

  const block = await request(app)
    .post('/api/admin/community/moderate')
    .set(auth(admin.token))
    .send({ targetType: 'post', targetId: id, action: 'block_author', reason: 'Test block' });
  assert.equal(block.status, 200, block.text);
  const blockedUser = await User.findById(author.user._id).lean();
  assert.equal(blockedUser.communityBlocked, true);

  const blockedPost = await createPost(author.token);
  assert.equal(blockedPost.status, 403);
  assert.match(blockedPost.body.message, /blocked/i);
});

test('per-user rate limits apply to posts, comments and votes', async () => {
  const limiter = await register('Rate Limited');
  // Target content is created before the tighter limits are switched on, so
  // the test only measures the limiter account's own actions.
  const target = await createPost(alice.token);
  const postId = target.body.data.id;
  const voteTargets = [];
  for (let index = 0; index < 3; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    const post = await createPost(alice.token);
    voteTargets.push(post.body.data.id);
  }

  const previousPosts = process.env.COMMUNITY_NEW_POSTS_PER_HOUR;
  const previousComments = process.env.COMMUNITY_NEW_COMMENTS_PER_HOUR;
  const previousVotes = process.env.COMMUNITY_NEW_VOTES_PER_MINUTE;
  process.env.COMMUNITY_NEW_POSTS_PER_HOUR = '2';
  process.env.COMMUNITY_NEW_COMMENTS_PER_HOUR = '2';
  process.env.COMMUNITY_NEW_VOTES_PER_MINUTE = '2';

  try {
    assert.equal((await createPost(limiter.token)).status, 201);
    assert.equal((await createPost(limiter.token)).status, 201);
    const thirdPost = await createPost(limiter.token);
    assert.equal(thirdPost.status, 429);

    assert.equal(
      (await request(app).post(`/api/community/posts/${postId}/comments`).set(auth(limiter.token)).send({ body: 'First allowed comment.' })).status,
      201
    );
    assert.equal(
      (await request(app).post(`/api/community/posts/${postId}/comments`).set(auth(limiter.token)).send({ body: 'Second allowed comment.' })).status,
      201
    );
    const thirdComment = await request(app)
      .post(`/api/community/posts/${postId}/comments`)
      .set(auth(limiter.token))
      .send({ body: 'Third comment should be limited.' });
    assert.equal(thirdComment.status, 429);

    assert.equal((await request(app).post(`/api/community/posts/${voteTargets[0]}/vote`).set(auth(limiter.token))).status, 200);
    assert.equal((await request(app).post(`/api/community/posts/${voteTargets[1]}/vote`).set(auth(limiter.token))).status, 200);
    const thirdVote = await request(app).post(`/api/community/posts/${voteTargets[2]}/vote`).set(auth(limiter.token));
    assert.equal(thirdVote.status, 429);
  } finally {
    if (previousPosts === undefined) delete process.env.COMMUNITY_NEW_POSTS_PER_HOUR;
    else process.env.COMMUNITY_NEW_POSTS_PER_HOUR = previousPosts;
    if (previousComments === undefined) delete process.env.COMMUNITY_NEW_COMMENTS_PER_HOUR;
    else process.env.COMMUNITY_NEW_COMMENTS_PER_HOUR = previousComments;
    if (previousVotes === undefined) delete process.env.COMMUNITY_NEW_VOTES_PER_MINUTE;
    else process.env.COMMUNITY_NEW_VOTES_PER_MINUTE = previousVotes;
  }
});

test('new accounts have a stricter link allowance', async () => {
  const previous = process.env.COMMUNITY_NEW_LINKS_PER_POST;
  process.env.COMMUNITY_NEW_LINKS_PER_POST = '1';
  try {
    const res = await createPost(alice.token, {
      body: 'Two links here: https://example.com/a and https://example.com/b are too many for a new account.',
    });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /too many links/i);
  } finally {
    if (previous === undefined) delete process.env.COMMUNITY_NEW_LINKS_PER_POST;
    else process.env.COMMUNITY_NEW_LINKS_PER_POST = previous;
  }
});

test('image upload rejects fake and oversized files, strips EXIF and requires alt text', async () => {
  const png = await sharp({ create: { width: 40, height: 30, channels: 3, background: '#b49a70' } }).png().toBuffer();

  const missingAlt = await request(app)
    .post('/api/community/uploads')
    .set(auth(alice.token))
    .attach('images', png, 'photo.png');
  assert.equal(missingAlt.status, 400, missingAlt.text);

  const fake = await request(app)
    .post('/api/community/uploads')
    .set(auth(alice.token))
    .field('alts', JSON.stringify(['Not really an image']))
    .attach('images', Buffer.from('this is plain text pretending to be a jpeg'), 'fake.jpg');
  assert.equal(fake.status, 400);
  assert.match(fake.body.message, /JPEG, PNG and WebP/i);

  const big = Buffer.alloc(5 * 1024 * 1024 + 1024, 0xff);
  const oversized = await request(app)
    .post('/api/community/uploads')
    .set(auth(alice.token))
    .field('alts', JSON.stringify(['Too large']))
    .attach('images', big, 'big.jpg');
  assert.equal(oversized.status, 400);

  // A JPEG carrying EXIF (including a GPS-free copyright tag) must come back
  // as a WebP with no EXIF at all.
  const exifJpeg = await sharp({ create: { width: 60, height: 40, channels: 3, background: '#849184' } })
    .jpeg()
    .withMetadata({ exif: { IFD0: { Copyright: 'Community Test', Software: 'sharp-test' } } })
    .toBuffer();
  const beforeMeta = await sharp(exifJpeg).metadata();
  assert.ok(beforeMeta.exif, 'test fixture should carry EXIF');

  const upload = await request(app)
    .post('/api/community/uploads')
    .set(auth(alice.token))
    .field('alts', JSON.stringify(['A plain green test image with no people']))
    .attach('images', exifJpeg, 'with-exif.jpg');
  assert.equal(upload.status, 201, upload.text);
  assert.equal(upload.body.data.length, 1);
  assert.equal(upload.body.data[0].width, 60);
  assert.match(upload.body.data[0].url, /\.webp$/);

  const storedFile = path.join(uploadDir, path.basename(upload.body.data[0].url));
  const afterMeta = await sharp(storedFile).metadata();
  assert.equal(afterMeta.format, 'webp');
  assert.equal(afterMeta.exif, undefined);

  const record = await CommunityUpload.findById(upload.body.data[0].id).lean();
  assert.equal(record.alt, 'A plain green test image with no people');
  assert.equal(String(record.user), String(alice.user._id));

  // Another account cannot attach an image it did not upload.
  const stolen = await createPost(bob.token, { imageIds: [upload.body.data[0].id] });
  assert.equal(stolen.status, 403);

  const owned = await createPost(alice.token, { imageIds: [upload.body.data[0].id] });
  assert.equal(owned.status, 201, owned.text);
  assert.equal(owned.body.data.images.length, 1);
  assert.equal(owned.body.data.images[0].alt, 'A plain green test image with no people');
});

test('saving a post stores server-derived details and appears in saved items', async () => {
  const created = await createPost(alice.token, { title: uniqueTitle('A post worth saving') });
  const id = created.body.data.id;

  const save = await request(app).post(`/api/community/posts/${id}/save`).set(auth(bob.token));
  assert.equal(save.status, 201, save.text);
  assert.equal(save.body.data.saved, true);

  const saved = await request(app).get('/api/saved?itemType=post').set(auth(bob.token));
  assert.equal(saved.status, 200);
  const item = saved.body.data.find((entry) => String(entry.itemId) === id);
  assert.ok(item);
  assert.equal(item.itemName, created.body.data.title);

  const unsave = await request(app).post(`/api/community/posts/${id}/save`).set(auth(bob.token));
  assert.equal(unsave.status, 200);
  assert.equal(unsave.body.data.saved, false);
  assert.equal(await SavedItem.countDocuments({ itemType: 'post', itemId: id }), 0);
});

test('feeds sort by hot/new/top, filter by board and search title and body', async () => {
  const board = await Board.findOne({ slug: 'food' }).lean();
  const older = await Post.create({
    author: alice.user._id,
    board: board._id,
    type: 'tip',
    title: 'An older post about filter coffee',
    body: 'Filter coffee is served in small steel tumblers in many places.',
    bodyHtml: '<p>Filter coffee</p>',
    score: 5,
    hotScore: 1,
    status: 'active',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
  });
  const newer = await Post.create({
    author: bob.user._id,
    board: board._id,
    type: 'question',
    title: 'A newer post about breakfast',
    body: 'What do people eat before a long train journey?',
    bodyHtml: '<p>Breakfast</p>',
    score: 1,
    hotScore: 99,
    status: 'active',
  });

  const top = await request(app).get('/api/community/posts?board=food&sort=top&t=all');
  assert.equal(top.status, 200);
  assert.equal(top.body.data[0].id, String(older._id));

  const recent = await request(app).get('/api/community/posts?board=food&sort=new');
  assert.equal(recent.body.data[0].id, String(newer._id));

  const hot = await request(app).get('/api/community/posts?board=food&sort=hot');
  assert.equal(hot.body.data[0].id, String(newer._id));

  const search = await request(app).get('/api/community/posts?q=filter%20coffee');
  assert.equal(search.status, 200);
  assert.ok(search.body.data.some((entry) => entry.id === String(older._id)));

  const dayTop = await request(app).get('/api/community/posts?board=food&sort=top&t=day');
  assert.equal(dayTop.status, 200);
  assert.ok(!dayTop.body.data.some((entry) => entry.id === String(older._id)));
});

test('profile shows real counts, posts and comments; saved tab is private', async () => {
  const profileRes = await request(app).get(`/api/community/u/${alice.user.username}`);
  assert.equal(profileRes.status, 200, profileRes.text);
  assert.ok(profileRes.body.data.profile, JSON.stringify(profileRes.body));
  assert.equal(profileRes.body.data.profile.username, alice.user.username);
  assert.ok(profileRes.body.data.profile.stats.posts > 0);
  assert.ok(Array.isArray(profileRes.body.data.posts));
  assert.ok(Array.isArray(profileRes.body.data.comments));
  assert.equal(profileRes.body.data.saved.length, 0);

  const owner = await request(app)
    .get(`/api/community/u/${alice.user.username}`)
    .set(auth(alice.token));
  assert.equal(owner.status, 200);
  assert.equal(owner.body.data.profile.isOwner, true);
});
