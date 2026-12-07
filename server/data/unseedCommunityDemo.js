/* eslint-disable no-console */
// Removes ONLY documents created by seedCommunityDemo.js (isDemo: true) and
// their stored images. Real users, posts, comments, votes and reports are
// never touched.
require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs/promises');
const path = require('path');

const Board = require('../models/Board');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Vote = require('../models/Vote');
const { Report } = require('../models/Report');
const CommunityUpload = require('../models/CommunityUpload');
const Trip = require('../models/Trip');
const User = require('../models/User');
const { deleteImage, LOCAL_DIR } = require('../services/storageAdapter');

async function unseed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra';
  await mongoose.connect(uri);
  console.log('Removing opt-in demo community content…');

  const uploads = await CommunityUpload.find({ isDemo: true }).select('publicId').lean();
  for (const upload of uploads) {
    await deleteImage(upload.publicId).catch(() => {});
  }

  // Also sweep local demo files even if their upload row was already removed by
  // an interrupted earlier run. The demo- prefix belongs to this seed only.
  let orphanedFiles = 0;
  try {
    const files = await fs.readdir(LOCAL_DIR);
    for (const file of files) {
      if (/^demo-.*\.webp$/.test(file)) {
        await fs.unlink(path.join(LOCAL_DIR, file)).catch(() => {});
        orphanedFiles += 1;
      }
    }
  } catch {
    // Local storage may not be in use (Cloudinary configured).
  }

  const boardIds = [
    ...new Set(
      (await Post.find({ isDemo: true }).select('board').lean()).map((post) => String(post.board))
    ),
  ];

  const removed = {
    uploads: (await CommunityUpload.deleteMany({ isDemo: true })).deletedCount + orphanedFiles,
    reports: (await Report.deleteMany({ isDemo: true })).deletedCount,
    comments: (await Comment.deleteMany({ isDemo: true })).deletedCount,
    votes: (await Vote.deleteMany({ isDemo: true })).deletedCount,
    posts: (await Post.deleteMany({ isDemo: true })).deletedCount,
    trips: (await Trip.deleteMany({ isDemo: true })).deletedCount,
    users: (await User.deleteMany({ isDemo: true, role: { $ne: 'admin' } })).deletedCount,
  };

  for (const boardId of boardIds) {
    const postsCount = await Post.countDocuments({ board: boardId, status: 'active' });
    await Board.updateOne({ _id: boardId }, { $set: { postsCount } });
  }

  console.log(
    `Removed: ${removed.posts} posts, ${removed.comments} comments, ${removed.votes} votes, ` +
      `${removed.uploads} images, ${removed.reports} reports, ${removed.trips} trips, ${removed.users} users.`
  );
  console.log('Real community content was not modified.');
  await mongoose.disconnect();
}

unseed().catch(async (err) => {
  console.error('Demo unseed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
