/* eslint-disable no-console */
// Additive, opt-in demo content for the community. Run with:
//   npm run seed:community-demo
//   npm run unseed:community-demo
//
// Every document written here has isDemo: true. Unseeding removes only those
// documents and their images; real users, posts, votes and comments are never
// touched. Demo accounts get random unusable passwords that are never printed.
require('dotenv').config();
const mongoose = require('mongoose');
const crypto = require('crypto');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');

const Board = require('../models/Board');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Vote = require('../models/Vote');
const CommunityUpload = require('../models/CommunityUpload');
const Trip = require('../models/Trip');
const User = require('../models/User');
const { renderBody } = require('../services/communityText');
const { computeHotScore } = require('../services/communityRanking');
const { processImage } = require('../services/imagePipeline');
const { saveImage } = require('../services/storageAdapter');
const { DEMO_USERS, IMAGES, POSTS, DEMO_TRIP } = require('./communityDemoContent');

const CACHE_DIR = path.join(os.tmpdir(), 'incredible-india-demo-images');
const HOUR = 60 * 60 * 1000;

function startOfUtcDay(date = new Date()) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

async function downloadPhoto(id) {
  const cached = path.join(CACHE_DIR, `${id}.jpg`);
  try {
    return await fs.readFile(cached);
  } catch {
    // Not cached yet.
  }
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'IncredibleIndiaDemoSeed/1.0 (community demo content)' },
  });
  if (!response.ok) throw new Error(`Could not download Pexels photo ${id} (${response.status})`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > 5 * 1024 * 1024) throw new Error(`Pexels photo ${id} is larger than 5 MB`);
  await fs.mkdir(CACHE_DIR, { recursive: true });
  await fs.writeFile(cached, buffer);
  return buffer;
}

async function findDemoUpload(id) {
  return CommunityUpload.findOne({
    isDemo: true,
    url: new RegExp(`demo-${id}\\.webp$`),
  });
}

async function ensureUpload(image, author) {
  const existing = await findDemoUpload(image.id);
  if (existing) return existing;

  const raw = await downloadPhoto(image.id);
  const processed = await processImage(raw);
  const publicId = `demo-${image.id}`;
  const saved = await saveImage(processed.buffer, { publicId });
  const upload = await CommunityUpload.create({
    user: author._id,
    url: saved.url,
    publicId: saved.publicId,
    width: processed.width,
    height: processed.height,
    alt: image.alt,
    credit: `Photo: ${image.photographer} / Pexels (Pexels License)`,
    creditUrl: image.page,
    isDemo: true,
  });
  return upload;
}

async function ensureDemoUsers() {
  const users = [];
  for (const entry of DEMO_USERS) {
    let user = await User.findOne({ username: entry.username });
    if (!user) {
      user = await User.create({
        name: entry.name,
        email: `${entry.username}@demo.invalid`,
        // Random, 64 characters, never printed or usable by anyone.
        password: crypto.randomBytes(32).toString('hex'),
        role: 'traveler',
        username: entry.username,
        isDemo: true,
      });
    } else {
      user.isDemo = true;
      user.name = entry.name;
      await user.save();
    }
    users.push(user);
  }
  return users;
}

async function ensureTrip(author) {
  const existing = await Trip.findOne({ shareToken: DEMO_TRIP.token });
  if (existing) {
    existing.isDemo = true;
    await existing.save();
    return existing;
  }
  const createdAt = new Date(startOfUtcDay() - DEMO_TRIP.daysAgo * 24 * HOUR);
  return Trip.create({
    user: author._id,
    destinationName: DEMO_TRIP.destinationName,
    title: DEMO_TRIP.title,
    startDate: createdAt,
    endDate: new Date(createdAt.getTime() + 6 * 24 * HOUR),
    travelers: 1,
    budgetTier: 'moderate',
    status: 'completed',
    travelStyle: 'solo',
    shareEnabled: true,
    shareVisibility: 'link',
    shareToken: DEMO_TRIP.token,
    isDemo: true,
    createdAt,
    updatedAt: createdAt,
  });
}

async function ensureComments(post, postCreatedAt, demoUsers, comments) {
  let sequence = 0;
  let total = 0;

  async function createComment(entry, parent, depth) {
    sequence += 1;
    const createdAt = new Date(postCreatedAt.getTime() + sequence * 9 * 60 * 1000);
    const score = entry.votes ? entry.votes.length : 0;
    const comment = await Comment.create({
      post: post._id,
      author: demoUsers[entry.user]._id,
      parent: parent ? parent._id : null,
      depth,
      body: entry.body,
      bodyHtml: renderBody(entry.body),
      score,
      status: 'active',
      isDemo: true,
      seedKey: `demo:comment:${post.seedKey}:${depth}:${sequence}`,
      createdAt,
      updatedAt: createdAt,
    });
    total += 1;

    for (const voter of entry.votes || []) {
      await Vote.updateOne(
        { user: demoUsers[voter]._id, targetType: 'comment', target: comment._id },
        { $setOnInsert: { isDemo: true, createdAt } },
        { upsert: true }
      );
    }

    for (const reply of entry.replies || []) {
      await createComment(reply, comment, Math.min(depth + 1, 3));
    }
    return comment;
  }

  for (const root of comments || []) {
    await createComment(root, null, 1);
  }
  return total;
}

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra';
  await mongoose.connect(uri);
  console.log('Seeding opt-in demo community content…');

  const boards = await Board.find({}).select('_id slug name').lean();
  const boardsBySlug = new Map(boards.map((board) => [board.slug, board]));
  const missing = [...new Set(POSTS.map((post) => post.boardSlug))].filter((slug) => !boardsBySlug.has(slug));
  if (missing.length) {
    throw new Error(`Missing boards: ${missing.join(', ')}. Run "npm run seed:community" first.`);
  }

  const demoUsers = await ensureDemoUsers();
  const trip = await ensureTrip(demoUsers[0]);
  const now = startOfUtcDay();
  let createdPosts = 0;
  let createdComments = 0;
  let createdVotes = 0;
  let createdUploads = 0;
  const touchedBoards = new Set();

  for (const item of POSTS) {
    const board = boardsBySlug.get(item.boardSlug);
    touchedBoards.add(String(board._id));
    const author = demoUsers[item.voters[0] ?? 0];
    const createdAt = new Date(now - item.hoursAgo * HOUR);

    const uploads = [];
    for (const image of item.images || []) {
      const before = await findDemoUpload(image.id);
      const upload = await ensureUpload(image, author);
      if (!before) createdUploads += 1;
      uploads.push(upload);
    }

    const postImages = uploads.map((upload) => ({
      url: upload.url,
      publicId: upload.publicId,
      width: upload.width,
      height: upload.height,
      alt: upload.alt,
      credit: upload.credit,
      creditUrl: upload.creditUrl,
    }));

    let post = await Post.findOne({ seedKey: item.seedKey });
    if (!post) {
      post = await Post.create({
        author: author._id,
        board: board._id,
        type: item.type,
        title: item.title,
        body: item.body,
        bodyHtml: renderBody(item.body),
        images: postImages,
        language: item.language,
        score: item.voters.length,
        commentsCount: 0,
        hotScore: computeHotScore(item.voters.length, createdAt),
        status: 'active',
        isDemo: true,
        seedKey: item.seedKey,
        trip: item.type === 'trip-report' ? trip._id : undefined,
        tripToken: item.type === 'trip-report' ? trip.shareToken : '',
        createdAt,
        updatedAt: createdAt,
      });
      createdPosts += 1;
    } else if (postImages.length) {
      // Keep the demo manifest authoritative across reruns (new images, fixed
      // alt text or credits) without touching any real post.
      await Post.updateOne({ _id: post._id }, { $set: { images: postImages } });
    }

    for (const upload of uploads) {
      if (!upload.usedByPost) {
        upload.usedByPost = post._id;
        await upload.save();
      }
    }

    for (const voter of item.voters) {
      const result = await Vote.updateOne(
        { user: demoUsers[voter]._id, targetType: 'post', target: post._id },
        { $setOnInsert: { isDemo: true, createdAt } },
        { upsert: true }
      );
      if (result.upsertedCount) createdVotes += 1;
    }

    const existingComments = await Comment.countDocuments({ post: post._id, isDemo: true });
    if (existingComments === 0 && item.comments?.length) {
      const count = await ensureComments(post, createdAt, demoUsers, item.comments);
      createdComments += count;
    }

    const commentsCount = await Comment.countDocuments({ post: post._id, status: 'active' });
    await Post.updateOne({ _id: post._id }, { $set: { commentsCount } });
  }

  for (const boardId of touchedBoards) {
    const postsCount = await Post.countDocuments({ board: boardId, status: 'active' });
    await Board.updateOne({ _id: boardId }, { $set: { postsCount } });
  }

  const totals = {
    users: await User.countDocuments({ isDemo: true }),
    posts: await Post.countDocuments({ isDemo: true }),
    comments: await Comment.countDocuments({ isDemo: true }),
    votes: await Vote.countDocuments({ isDemo: true }),
    uploads: await CommunityUpload.countDocuments({ isDemo: true }),
  };

  console.log(
    `Demo seed complete. New this run: ${createdPosts} posts, ${createdComments} comments, ` +
      `${createdVotes} votes, ${createdUploads} images.`
  );
  console.log(
    `Demo totals: ${totals.users} users, ${totals.posts} posts, ${totals.comments} comments, ` +
      `${totals.votes} votes, ${totals.uploads} images.`
  );
  console.log('Every item is marked Demo in the interface. Remove it with: npm run unseed:community-demo');
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Demo seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
