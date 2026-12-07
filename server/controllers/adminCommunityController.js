const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');

const Board = require('../models/Board');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { Report } = require('../models/Report');
const { recordAdminActivity } = require('../services/adminActivity');
const { sanitizeSource } = require('../services/communityText');

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .slice(0, 60);
}

async function uniqueBoardSlug(base) {
  const root = slugify(base) || `board-${Date.now()}`;
  let slug = root;
  let n = 1;
  for (;;) {
    const existing = await Board.findOne({ slug }).select('_id').lean();
    if (!existing) return slug;
    n += 1;
    slug = `${root}-${n}`;
  }
}

function canIncludeDemo(query) {
  return query.includeDemo === 'true';
}

// @desc     Moderation queue grouped by offending item
// @route    GET /api/admin/community/moderation
const listModerationQueue = asyncHandler(async (req, res) => {
  const includeDemo = canIncludeDemo(req.query);
  const demoFilter = includeDemo ? {} : { isDemo: { $ne: true } };

  const [posts, comments] = await Promise.all([
    Post.find({ ...demoFilter, $or: [{ status: { $in: ['hidden', 'removed'] } }, { reportsCount: { $gt: 0 } }] })
      .sort({ updatedAt: -1 })
      .limit(80)
      .populate('author', 'name username isDemo')
      .populate('board', 'slug name')
      .lean(),
    Comment.find({ ...demoFilter, $or: [{ status: { $in: ['hidden', 'removed'] } }, { reportsCount: { $gt: 0 } }] })
      .sort({ updatedAt: -1 })
      .limit(120)
      .populate('author', 'name username isDemo')
      .populate('post', 'title')
      .lean(),
  ]);

  const reportTargets = [
    ...posts.map((post) => post._id),
    ...comments.map((comment) => comment._id),
  ];
  const reports = reportTargets.length
    ? await Report.find({ target: { $in: reportTargets } })
        .sort({ createdAt: -1 })
        .populate('reporter', 'name username')
        .lean()
    : [];
  const reportsByTarget = new Map();
  reports.forEach((report) => {
    const key = String(report.target);
    if (!reportsByTarget.has(key)) reportsByTarget.set(key, []);
    reportsByTarget.get(key).push({
      id: String(report._id),
      reason: report.reason,
      details: report.details,
      status: report.status,
      reporter: report.reporter?.username || report.reporter?.name || 'Unknown',
      createdAt: report.createdAt,
    });
  });

  const items = [
    ...posts.map((post) => ({
      targetType: 'post',
      targetId: String(post._id),
      title: post.title,
      body: post.body?.slice(0, 400) || '',
      author: {
        id: String(post.author?._id || ''),
        name: post.author?.name || 'Unknown',
        username: post.author?.username || '',
        isDemo: Boolean(post.author?.isDemo),
      },
      context: post.board ? `c/${post.board.slug}` : '',
      status: post.status,
      reportsCount: post.reportsCount || 0,
      reports: reportsByTarget.get(String(post._id)) || [],
      createdAt: post.createdAt,
    })),
    ...comments.map((comment) => ({
      targetType: 'comment',
      targetId: String(comment._id),
      title: (comment.body || '').slice(0, 160),
      body: comment.body || '',
      author: {
        id: String(comment.author?._id || ''),
        name: comment.author?.name || 'Unknown',
        username: comment.author?.username || '',
        isDemo: Boolean(comment.author?.isDemo),
      },
      context: comment.post?.title ? `On: ${comment.post.title}` : '',
      status: comment.status,
      reportsCount: comment.reportsCount || 0,
      reports: reportsByTarget.get(String(comment._id)) || [],
      createdAt: comment.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ success: true, count: items.length, data: items, includeDemo });
});

// @desc     Hide, restore, remove or dismiss a reported item; block its author
// @route    POST /api/admin/community/moderate
const moderateItem = asyncHandler(async (req, res) => {
  const { targetType, targetId, action } = req.body;
  if (!['post', 'comment'].includes(targetType)) return fail(res, 400, 'Unknown content type');
  if (!['hide', 'restore', 'remove', 'dismiss', 'block_author'].includes(action)) {
    return fail(res, 400, 'Unknown moderation action');
  }
  if (!mongoose.isValidObjectId(targetId)) return fail(res, 400, 'Invalid content id');

  const Model = targetType === 'post' ? Post : Comment;
  const target = await Model.findById(targetId).populate('author', 'name username isDemo');
  if (!target) return fail(res, 404, 'Content not found');

  const previousStatus = target.status;

  if (action === 'hide') {
    target.status = 'hidden';
    await target.save();
  } else if (action === 'restore' || action === 'dismiss') {
    target.status = 'active';
    await target.save();
    await Report.updateMany(
      { targetType, target: target._id, status: 'pending' },
      { $set: { status: action === 'restore' ? 'actioned' : 'dismissed', handledBy: req.user._id, handledAt: new Date() } }
    );
  } else if (action === 'remove') {
    target.status = 'removed';
    await target.save();
    await Report.updateMany(
      { targetType, target: target._id, status: 'pending' },
      { $set: { status: 'actioned', handledBy: req.user._id, handledAt: new Date() } }
    );
  } else if (action === 'block_author') {
    if (!target.author?._id) return fail(res, 400, 'This content has no author to block');
    await User.updateOne(
      { _id: target.author._id },
      {
        $set: {
          communityBlocked: true,
          communityBlockedAt: new Date(),
          communityBlockedReason: sanitizeSource(req.body.reason || 'Blocked by a moderator', 300),
        },
      }
    );
  }

  // Board counters follow active posts only.
  if (targetType === 'post' && target.board) {
    if (previousStatus === 'active' && target.status !== 'active') {
      await Board.updateOne({ _id: target.board, postsCount: { $gt: 0 } }, { $inc: { postsCount: -1 } });
    } else if (previousStatus !== 'active' && target.status === 'active') {
      await Board.updateOne({ _id: target.board }, { $inc: { postsCount: 1 } });
    }
  }

  await recordAdminActivity(req, {
    action: `community.${action}`,
    targetType,
    targetId: target._id,
    targetLabel: target.title || target.body?.slice(0, 120) || String(target._id),
    detail:
      action === 'block_author'
        ? `Blocked ${target.author?.username || target.author?.name || 'author'} from posting`
        : `Status changed from ${previousStatus} to ${target.status}`,
  });

  res.json({ success: true, data: { targetType, targetId: String(target._id), status: target.status, action } });
});

// @desc     Boards manager list (includes archived boards)
// @route    GET /api/admin/community/boards
const listBoards = asyncHandler(async (req, res) => {
  const boards = await Board.find().sort({ kind: 1, order: 1, name: 1 }).lean();
  res.json({ success: true, data: boards });
});

// @desc     Create a board
// @route    POST /api/admin/community/boards
const createBoard = asyncHandler(async (req, res) => {
  const name = sanitizeSource(req.body.name || '', 80);
  if (name.length < 2) return fail(res, 400, 'Board name is required');
  const kind = req.body.kind === 'theme' ? 'theme' : 'state';
  const description = sanitizeSource(req.body.description || '', 500);
  const rules = Array.isArray(req.body.rules)
    ? req.body.rules.slice(0, 8).map((rule) => sanitizeSource(rule, 240)).filter(Boolean)
    : [];

  const board = await Board.create({
    slug: await uniqueBoardSlug(req.body.slug || name),
    name,
    kind,
    description,
    rules,
    official: Boolean(req.body.official),
    order: Number(req.body.order) || 0,
  });

  await recordAdminActivity(req, {
    action: 'community.board.create',
    targetType: 'board',
    targetId: board._id,
    targetLabel: board.name,
    detail: `Created ${board.kind} board c/${board.slug}`,
  });

  res.status(201).json({ success: true, data: board });
});

// @desc     Edit or archive a board
// @route    PUT /api/admin/community/boards/:id
const updateBoard = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 400, 'Invalid board id');
  const board = await Board.findById(req.params.id);
  if (!board) return fail(res, 404, 'Board not found');

  if (req.body.name !== undefined) {
    const name = sanitizeSource(req.body.name, 80);
    if (name.length < 2) return fail(res, 400, 'Board name is required');
    board.name = name;
  }
  if (req.body.description !== undefined) board.description = sanitizeSource(req.body.description, 500);
  if (req.body.kind !== undefined) board.kind = req.body.kind === 'theme' ? 'theme' : 'state';
  if (req.body.rules !== undefined) {
    board.rules = Array.isArray(req.body.rules)
      ? req.body.rules.slice(0, 8).map((rule) => sanitizeSource(rule, 240)).filter(Boolean)
      : [];
  }
  if (req.body.archived !== undefined) board.archived = req.body.archived === true || req.body.archived === 'true';
  if (req.body.order !== undefined) board.order = Number(req.body.order) || 0;
  await board.save();

  await recordAdminActivity(req, {
    action: board.archived ? 'community.board.archive' : 'community.board.update',
    targetType: 'board',
    targetId: board._id,
    targetLabel: board.name,
    detail: board.archived ? 'Archived board' : 'Updated board settings',
  });

  res.json({ success: true, data: board });
});

module.exports = { listModerationQueue, moderateItem, listBoards, createBoard, updateBoard };
