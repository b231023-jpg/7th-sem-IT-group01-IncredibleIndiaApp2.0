const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');

const Board = require('../models/Board');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Vote = require('../models/Vote');
const { Report, REPORT_REASONS } = require('../models/Report');
const CommunityUpload = require('../models/CommunityUpload');
const SavedItem = require('../models/SavedItem');
const Destination = require('../models/Destination');
const User = require('../models/User');

const { COMMUNITY_LANGUAGES } = require('../utils/languages');
const { ensureUsername } = require('../utils/username');
const {
  LIMITS,
  sanitizeSource,
  renderBody,
  countLinks,
  containsBannedWord,
} = require('../services/communityText');
const {
  assertCanPost,
  assertCanComment,
  assertCanVote,
  reportHideThreshold,
} = require('../services/communityLimits');
const { computeHotScore } = require('../services/communityRanking');
const { saveImage, deleteImage, storageMode } = require('../services/storageAdapter');
const { processImage } = require('../services/imagePipeline');

const POST_TYPES = ['story', 'question', 'tip', 'photo', 'trip-report'];
const AUTHOR_FIELDS = 'name username avatar role isDemo createdAt';
const BOARD_FIELDS = 'slug name kind description official archived';

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const clampLimit = (value, fallback = 20) => Math.min(50, Math.max(1, parseInt(value, 10) || fallback));

function encodeCursor(payload) {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

function decodeCursor(value) {
  if (!value || typeof value !== 'string' || value.length > 200) return null;
  try {
    const parsed = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function serializeAuthor(user) {
  if (!user) {
    return { id: null, name: 'Deleted account', username: '', avatar: '', role: 'traveler', isDemo: false };
  }
  return {
    id: String(user._id || user),
    name: user.name || 'Traveller',
    username: user.username || '',
    avatar: user.avatar || '',
    role: user.role || 'traveler',
    isDemo: Boolean(user.isDemo),
    // Only shown on profiles; harmless in a compact form elsewhere.
    joinedAt: user.createdAt || null,
  };
}

function excerptOf(body) {
  return String(body || '')
    .replace(/^\s*(?:[-*+]|\d+[.)])\s+/gm, '')
    .replace(/[*_`>#]/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 280);
}

function serializePost(post, { viewer, voted = false, saved = false, detail = false } = {}) {
  const authorId = String(post.author?._id || post.author);
  return {
    id: String(post._id),
    type: post.type,
    title: post.title,
    excerpt: excerptOf(post.body),
    body: detail ? post.body : undefined,
    bodyHtml: detail ? post.bodyHtml : undefined,
    images: (post.images || []).map((image) => ({
      url: image.url,
      alt: image.alt,
      width: image.width,
      height: image.height,
      credit: image.credit || '',
      creditUrl: image.creditUrl || '',
    })),
    board: post.board && post.board.slug
      ? {
          id: String(post.board._id),
          slug: post.board.slug,
          name: post.board.name,
          kind: post.board.kind,
        }
      : null,
    author: serializeAuthor(post.author),
    destinationName: post.destinationName || '',
    destinationId: detail && post.destination ? String(post.destination) : undefined,
    language: post.language || 'en',
    score: post.score || 0,
    commentsCount: post.commentsCount || 0,
    status: post.status,
    official: Boolean(post.official),
    isDemo: Boolean(post.isDemo),
    editedAt: post.editedAt || null,
    createdAt: post.createdAt,
    tripToken: detail ? post.tripToken || '' : undefined,
    viewer: {
      voted: Boolean(voted),
      saved: Boolean(saved),
      isAuthor: Boolean(viewer && authorId === String(viewer._id)),
    },
  };
}

function serializeComment(comment, { viewer, voted = false } = {}) {
  const removed = comment.status === 'removed';
  return {
    id: String(comment._id),
    body: removed ? '' : comment.body,
    bodyHtml: removed ? '' : comment.bodyHtml,
    deleted: removed,
    depth: comment.depth,
    parent: comment.parent ? String(comment.parent) : null,
    author: removed ? serializeAuthor(null) : serializeAuthor(comment.author),
    score: comment.score || 0,
    status: comment.status,
    isDemo: Boolean(comment.isDemo) && !removed,
    editedAt: comment.editedAt || null,
    createdAt: comment.createdAt,
    viewer: {
      voted: Boolean(voted),
      isAuthor: Boolean(!removed && viewer && String(comment.author?._id || comment.author) === String(viewer._id)),
    },
    replies: [],
  };
}

async function viewerMaps(viewer, postIds, commentIds) {
  if (!viewer) return { postVotes: new Set(), commentVotes: new Set(), saved: new Set() };
  const [postVotes, commentVotes, saved] = await Promise.all([
    postIds.length
      ? Vote.find({ user: viewer._id, targetType: 'post', target: { $in: postIds } }).select('target').lean()
      : [],
    commentIds.length
      ? Vote.find({ user: viewer._id, targetType: 'comment', target: { $in: commentIds } }).select('target').lean()
      : [],
    postIds.length
      ? SavedItem.find({ user: viewer._id, itemType: 'post', itemId: { $in: postIds } }).select('itemId').lean()
      : [],
  ]);
  return {
    postVotes: new Set(postVotes.map((vote) => String(vote.target))),
    commentVotes: new Set(commentVotes.map((vote) => String(vote.target))),
    saved: new Set(saved.map((item) => String(item.itemId))),
  };
}

// ------------------------------------------------------------------ boards

const getBoards = asyncHandler(async (req, res) => {
  const boards = await Board.find({ archived: { $ne: true } })
    .select(BOARD_FIELDS + ' followersCount postsCount order')
    .sort({ kind: 1, order: 1, name: 1 })
    .lean();

  res.json({
    success: true,
    count: boards.length,
    data: boards.map((board) => ({
      id: String(board._id),
      slug: board.slug,
      name: board.name,
      kind: board.kind,
      description: board.description,
      official: Boolean(board.official),
      followersCount: board.followersCount || 0,
      postsCount: board.postsCount || 0,
    })),
  });
});

const getBoard = asyncHandler(async (req, res) => {
  const board = await Board.findOne({ slug: String(req.params.slug).toLowerCase(), archived: { $ne: true } }).lean();
  if (!board) return fail(res, 404, 'Board not found');
  res.json({
    success: true,
    data: {
      id: String(board._id),
      slug: board.slug,
      name: board.name,
      kind: board.kind,
      description: board.description,
      rules: board.rules || [],
      official: Boolean(board.official),
      followersCount: board.followersCount || 0,
      postsCount: board.postsCount || 0,
    },
  });
});

// ------------------------------------------------------------------- feed

const listPosts = asyncHandler(async (req, res) => {
  const sort = ['hot', 'new', 'top'].includes(req.query.sort) ? req.query.sort : 'hot';
  const range = ['day', 'week', 'month', 'all'].includes(req.query.t) ? req.query.t : 'all';
  const limit = clampLimit(req.query.limit);
  const filter = { status: 'active' };

  if (req.query.board) {
    const board = await Board.findOne({ slug: String(req.query.board).toLowerCase() }).select('_id').lean();
    if (!board) return res.json({ success: true, data: [], nextCursor: null });
    filter.board = board._id;
  }
  if (req.query.type && POST_TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (req.query.language && COMMUNITY_LANGUAGES.includes(String(req.query.language))) {
    filter.language = String(req.query.language);
  }
  if (req.query.destination && mongoose.isValidObjectId(req.query.destination)) {
    filter.destination = req.query.destination;
  }
  if (req.query.q && String(req.query.q).trim()) {
    filter.$text = { $search: String(req.query.q).trim().slice(0, 120) };
  }
  if (sort === 'top' && range !== 'all') {
    const days = range === 'day' ? 1 : range === 'week' ? 7 : 30;
    filter.createdAt = { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) };
  }

  const cursor = decodeCursor(req.query.cursor);
  let sortSpec;
  let cursorValue;
  if (sort === 'top') {
    sortSpec = { score: -1, _id: -1 };
    cursorValue = cursor?.score;
  } else if (sort === 'new') {
    sortSpec = { createdAt: -1, _id: -1 };
    cursorValue = cursor?.createdAt ? new Date(cursor.createdAt) : null;
  } else {
    sortSpec = { hotScore: -1, _id: -1 };
    cursorValue = cursor?.hotScore;
  }

  if (cursor && cursorValue !== undefined && cursorValue !== null) {
    const id = mongoose.isValidObjectId(cursor.id) ? cursor.id : null;
    if (cursorValue instanceof Date) {
      filter.$and = [
        {
          $or: [
            { createdAt: { $lt: cursorValue } },
            { createdAt: cursorValue, _id: { $lt: id } },
          ],
        },
      ];
    } else if (id) {
      const field = sort === 'top' ? 'score' : 'hotScore';
      filter.$and = [
        {
          $or: [
            { [field]: { $lt: cursorValue } },
            { [field]: cursorValue, _id: { $lt: id } },
          ],
        },
      ];
    }
  }

  const posts = await Post.find(filter)
    .sort(sortSpec)
    .limit(limit + 1)
    .populate('board', 'slug name kind')
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const hasMore = posts.length > limit;
  const page = hasMore ? posts.slice(0, limit) : posts;
  const maps = await viewerMaps(
    req.user,
    page.map((post) => post._id),
    []
  );

  const last = page[page.length - 1];
  let nextCursor = null;
  if (hasMore && last) {
    nextCursor = sort === 'top'
      ? encodeCursor({ score: last.score, id: String(last._id) })
      : sort === 'new'
        ? encodeCursor({ createdAt: new Date(last.createdAt).toISOString(), id: String(last._id) })
        : encodeCursor({ hotScore: last.hotScore, id: String(last._id) });
  }

  res.json({
    success: true,
    count: page.length,
    data: page.map((post) =>
      serializePost(post, {
        viewer: req.user,
        voted: maps.postVotes.has(String(post._id)),
        saved: maps.saved.has(String(post._id)),
      })
    ),
    nextCursor,
    sort,
    range,
  });
});

const getPost = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Post not found');
  const post = await Post.findById(req.params.id)
    .populate('board', 'slug name kind')
    .populate('author', AUTHOR_FIELDS)
    .lean();
  if (!post) return fail(res, 404, 'Post not found');

  const isOwner = req.user && String(post.author?._id) === String(req.user._id);
  const isAdmin = req.user?.role === 'admin';
  if (post.status !== 'active' && !isOwner && !isAdmin) {
    return fail(res, 404, 'Post not found');
  }

  const maps = await viewerMaps(req.user, [post._id], []);
  res.json({
    success: true,
    data: serializePost(post, {
      viewer: req.user,
      voted: maps.postVotes.has(String(post._id)),
      saved: maps.saved.has(String(post._id)),
      detail: true,
    }),
  });
});

// --------------------------------------------------------------- create/edit

function validateTitle(res, value) {
  if (typeof value === 'string' && value.trim().length > LIMITS.titleMax) {
    return fail(res, 400, 'Titles can be at most 150 characters');
  }
  const title = sanitizeSource(value, LIMITS.titleMax);
  if (title.length < LIMITS.titleMin) return fail(res, 400, 'Give your post a title of at least 3 characters');
  if (title.length > LIMITS.titleMax) return fail(res, 400, 'Titles can be at most 150 characters');
  if (containsBannedWord(title)) return fail(res, 400, 'This title contains language that is not allowed');
  return title;
}

function validateBody(res, value) {
  if (typeof value === 'string' && value.length > LIMITS.bodyMax) {
    return fail(res, 400, 'Posts can be at most 10,000 characters');
  }
  const body = sanitizeSource(value, LIMITS.bodyMax);
  if (body.length < LIMITS.bodyMin) return fail(res, 400, 'Write at least 10 characters in your post');
  if (body.length > LIMITS.bodyMax) return fail(res, 400, 'Posts can be at most 10,000 characters');
  if (containsBannedWord(body)) return fail(res, 400, 'This post contains language that is not allowed');
  return body;
}

async function loadOwnedImages(res, imageIds, user, { existingPostId } = {}) {
  if (imageIds === undefined) return null;
  if (!Array.isArray(imageIds)) return fail(res, 400, 'Images must be a list');
  if (imageIds.length > LIMITS.maxImages) return fail(res, 400, 'You can attach up to 4 images');
  const ids = [...new Set(imageIds.map(String))];
  if (ids.some((id) => !mongoose.isValidObjectId(id))) return fail(res, 400, 'One of the images is not valid');

  const uploads = await CommunityUpload.find({
    _id: { $in: ids },
    user: user._id,
  }).lean();
  if (uploads.length !== ids.length) return fail(res, 403, 'You can only use images you uploaded');

  const used = uploads.find(
    (upload) => upload.usedByPost && String(upload.usedByPost) !== String(existingPostId || '')
  );
  if (used) return fail(res, 400, 'One of those images is already used on another post');

  return uploads;
}

const createPost = asyncHandler(async (req, res) => {
  const { boardSlug, destinationId } = req.body;
  const type = POST_TYPES.includes(req.body.type) ? req.body.type : null;
  if (!type) return fail(res, 400, 'Choose a valid post type');

  if (!boardSlug || typeof boardSlug !== 'string') return fail(res, 400, 'Choose a board');
  const board = await Board.findOne({ slug: boardSlug.toLowerCase(), archived: { $ne: true } });
  if (!board) return fail(res, 400, 'That board is not available');

  const title = validateTitle(res, req.body.title);
  const body = validateBody(res, req.body.body);

  const language = req.body.language === undefined ? 'en' : String(req.body.language);
  if (!COMMUNITY_LANGUAGES.includes(language)) return fail(res, 400, 'Choose a supported language');

  const linkCount = countLinks(body) + countLinks(title);
  const limitError = await assertCanPost(req.user, { Post, linkCount });
  if (limitError) return fail(res, limitError.status, limitError.message);

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const duplicate = await Post.findOne({
    author: req.user._id,
    status: 'active',
    createdAt: { $gte: since },
    title: { $regex: `^${escapeRegex(title)}$`, $options: 'i' },
  }).select('_id').lean();
  if (duplicate) return fail(res, 409, 'You already posted this title in the last 24 hours');

  let destination = null;
  if (destinationId) {
    if (!mongoose.isValidObjectId(destinationId)) return fail(res, 400, 'That destination is not valid');
    destination = await Destination.findById(destinationId).select('name published').lean();
    if (!destination || destination.published === false) return fail(res, 400, 'That destination is not available');
  }

  const uploads = await loadOwnedImages(res, req.body.imageIds, req.user);
  const images = (uploads || []).map((upload) => ({
    url: upload.url,
    publicId: upload.publicId,
    width: upload.width,
    height: upload.height,
    alt: upload.alt,
    credit: upload.credit || '',
    creditUrl: upload.creditUrl || '',
  }));

  await ensureUsername(req.user);

  const post = await Post.create({
    author: req.user._id,
    board: board._id,
    type,
    title,
    body,
    bodyHtml: renderBody(body),
    images,
    destination: destination?._id,
    destinationName: destination?.name || '',
    language,
    score: 0,
    commentsCount: 0,
    hotScore: computeHotScore(0, new Date()),
    status: 'active',
    official: false,
    isDemo: false,
  });

  if (uploads?.length) {
    await CommunityUpload.updateMany({ _id: { $in: uploads.map((upload) => upload._id) } }, { $set: { usedByPost: post._id } });
  }
  await Board.updateOne({ _id: board._id }, { $inc: { postsCount: 1 } });

  const populated = await Post.findById(post._id)
    .populate('board', 'slug name kind')
    .populate('author', AUTHOR_FIELDS)
    .lean();

  res.status(201).json({ success: true, data: serializePost(populated, { viewer: req.user, detail: true }) });
});

const updatePost = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Post not found');
  const post = await Post.findById(req.params.id);
  if (!post) return fail(res, 404, 'Post not found');
  if (String(post.author) !== String(req.user._id)) return fail(res, 403, 'You can only edit your own posts');
  if (post.status === 'removed') return fail(res, 400, 'A deleted post cannot be edited');

  // Field whitelist: score, status, official, reportsCount, author and board
  // are deliberately not readable from the request body.
  if (req.body.title !== undefined) post.title = validateTitle(res, req.body.title);
  if (req.body.body !== undefined) {
    post.body = validateBody(res, req.body.body);
    post.bodyHtml = renderBody(post.body);
  }
  if (req.body.type !== undefined) {
    if (!POST_TYPES.includes(req.body.type)) return fail(res, 400, 'Choose a valid post type');
    post.type = req.body.type;
  }
  if (req.body.language !== undefined) {
    if (!COMMUNITY_LANGUAGES.includes(String(req.body.language))) return fail(res, 400, 'Choose a supported language');
    post.language = String(req.body.language);
  }
  if (req.body.destinationId !== undefined) {
    if (!req.body.destinationId) {
      post.destination = undefined;
      post.destinationName = '';
    } else {
      if (!mongoose.isValidObjectId(req.body.destinationId)) return fail(res, 400, 'That destination is not valid');
      const destination = await Destination.findById(req.body.destinationId).select('name published').lean();
      if (!destination || destination.published === false) return fail(res, 400, 'That destination is not available');
      post.destination = destination._id;
      post.destinationName = destination.name;
    }
  }
  if (req.body.imageIds !== undefined) {
    const uploads = await loadOwnedImages(res, req.body.imageIds, req.user, { existingPostId: post._id });
    post.images = (uploads || []).map((upload) => ({
      url: upload.url,
      publicId: upload.publicId,
      width: upload.width,
      height: upload.height,
      alt: upload.alt,
      credit: upload.credit || '',
      creditUrl: upload.creditUrl || '',
    }));
  }
  post.editedAt = new Date();
  await post.save();

  const populated = await Post.findById(post._id)
    .populate('board', 'slug name kind')
    .populate('author', AUTHOR_FIELDS)
    .lean();
  res.json({ success: true, data: serializePost(populated, { viewer: req.user, detail: true }) });
});

const deletePost = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Post not found');
  const post = await Post.findById(req.params.id);
  if (!post) return fail(res, 404, 'Post not found');
  if (String(post.author) !== String(req.user._id)) return fail(res, 403, 'You can only delete your own posts');
  if (post.status !== 'removed') {
    post.status = 'removed';
    await post.save();
    await Board.updateOne({ _id: post.board, postsCount: { $gt: 0 } }, { $inc: { postsCount: -1 } });
  }
  res.json({ success: true, message: 'Post deleted' });
});

// ------------------------------------------------------------------ votes

async function toggleVote({ res, user, targetType, target, Model }) {
  const existing = await Vote.findOne({ user: user._id, targetType, target: target._id });
  if (existing) {
    await existing.deleteOne();
    const updated = await Model.findOneAndUpdate(
      { _id: target._id, score: { $gt: 0 } },
      { $inc: { score: -1 } },
      { new: true }
    );
    if (targetType === 'post' && updated) {
      await Post.updateOne({ _id: updated._id }, { $set: { hotScore: computeHotScore(updated.score, updated.createdAt) } });
    }
    return res.json({
      success: true,
      data: { voted: false, score: updated?.score ?? Math.max(0, (target.score || 0) - 1), targetType, targetId: String(target._id) },
    });
  }

  try {
    await Vote.create({ user: user._id, targetType, target: target._id });
  } catch (err) {
    // A double-click can race the unique index; treat the second write as the
    // same vote instead of returning a server error.
    if (err.code !== 11000) throw err;
  }
  const updated = await Model.findByIdAndUpdate(target._id, { $inc: { score: 1 } }, { new: true });
  if (targetType === 'post' && updated) {
    await Post.updateOne({ _id: updated._id }, { $set: { hotScore: computeHotScore(updated.score, updated.createdAt) } });
  }
  return res.json({
    success: true,
    data: { voted: true, score: updated?.score ?? (target.score || 0) + 1, targetType, targetId: String(target._id) },
  });
}

const votePost = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Post not found');
  const post = await Post.findById(req.params.id).select('score createdAt status');
  if (!post || post.status !== 'active') return fail(res, 404, 'Post not found');
  const limitError = await assertCanVote(req.user, { Vote });
  if (limitError) return fail(res, limitError.status, limitError.message);
  return toggleVote({ res, user: req.user, targetType: 'post', target: post, Model: Post });
});

const voteComment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Comment not found');
  const comment = await Comment.findById(req.params.id).select('score status');
  if (!comment || comment.status !== 'active') return fail(res, 404, 'Comment not found');
  const limitError = await assertCanVote(req.user, { Vote });
  if (limitError) return fail(res, limitError.status, limitError.message);
  return toggleVote({ res, user: req.user, targetType: 'comment', target: comment, Model: Comment });
});

// --------------------------------------------------------------- comments

function buildCommentTree(comments, viewer, votedSet) {
  const nodes = new Map();
  comments.forEach((comment) => {
    nodes.set(String(comment._id), { ...serializeComment(comment, { viewer, voted: votedSet.has(String(comment._id)) }) });
  });
  const roots = [];
  nodes.forEach((node) => {
    if (node.parent && nodes.has(node.parent) && node.depth > 1) {
      nodes.get(node.parent).replies.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

function sortComments(nodes, sort) {
  const compare = {
    best: (a, b) => b.score - a.score || new Date(b.createdAt) - new Date(a.createdAt),
    new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    old: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  }[sort] || ((a, b) => b.score - a.score);
  nodes.sort(compare);
  nodes.forEach((node) => sortComments(node.replies, 'best'));
  return nodes;
}

const listComments = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Post not found');
  const post = await Post.findById(req.params.id).select('status author').lean();
  if (!post) return fail(res, 404, 'Post not found');
  const isOwner = req.user && String(post.author) === String(req.user._id);
  if (post.status !== 'active' && !isOwner && req.user?.role !== 'admin') {
    return fail(res, 404, 'Post not found');
  }

  const comments = await Comment.find({ post: post._id, status: { $in: ['active', 'removed'] } })
    .sort({ createdAt: 1 })
    .limit(500)
    .populate('author', AUTHOR_FIELDS)
    .lean();

  const maps = await viewerMaps(req.user, [], comments.map((comment) => comment._id));
  const tree = sortComments(buildCommentTree(comments, req.user, maps.commentVotes), req.query.sort || 'best');

  res.json({ success: true, count: comments.length, data: tree });
});

const createComment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Post not found');
  const post = await Post.findById(req.params.id).select('status author');
  if (!post || post.status !== 'active') return fail(res, 404, 'Post not found');

  const body = sanitizeSource(req.body.body, LIMITS.commentMax);
  if (body.length < LIMITS.commentMin) return fail(res, 400, 'Write at least 2 characters in your reply');
  if (body.length > LIMITS.commentMax) return fail(res, 400, 'Replies can be at most 3,000 characters');
  if (containsBannedWord(body)) return fail(res, 400, 'This reply contains language that is not allowed');

  let parent = null;
  let depth = 1;
  if (req.body.parentId) {
    if (!mongoose.isValidObjectId(req.body.parentId)) return fail(res, 400, 'That reply is not valid');
    parent = await Comment.findOne({ _id: req.body.parentId, post: post._id, status: 'active' }).select('depth').lean();
    if (!parent) return fail(res, 404, 'The comment you are replying to is not available');
    depth = parent.depth + 1;
    if (depth > 3) return fail(res, 400, 'Replies can be nested three levels deep');
  }

  const limitError = await assertCanComment(req.user, { Comment, linkCount: countLinks(body) });
  if (limitError) return fail(res, limitError.status, limitError.message);

  await ensureUsername(req.user);

  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    parent: parent?._id || null,
    depth,
    body,
    bodyHtml: renderBody(body),
    score: 0,
    status: 'active',
    official: false,
  });

  await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: 1 } });
  const populated = await Comment.findById(comment._id).populate('author', AUTHOR_FIELDS).lean();

  res.status(201).json({ success: true, data: serializeComment(populated, { viewer: req.user }) });
});

const updateComment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Comment not found');
  const comment = await Comment.findById(req.params.id);
  if (!comment || comment.status === 'removed') return fail(res, 404, 'Comment not found');
  if (String(comment.author) !== String(req.user._id)) return fail(res, 403, 'You can only edit your own comments');

  if (typeof req.body.body === 'string' && req.body.body.length > LIMITS.commentMax) {
    return fail(res, 400, 'Replies can be at most 3,000 characters');
  }
  const body = sanitizeSource(req.body.body, LIMITS.commentMax);
  if (body.length < LIMITS.commentMin) return fail(res, 400, 'Write at least 2 characters in your reply');
  if (containsBannedWord(body)) return fail(res, 400, 'This reply contains language that is not allowed');

  comment.body = body;
  comment.bodyHtml = renderBody(body);
  comment.editedAt = new Date();
  await comment.save();

  const populated = await Comment.findById(comment._id).populate('author', AUTHOR_FIELDS).lean();
  res.json({ success: true, data: serializeComment(populated, { viewer: req.user }) });
});

const deleteComment = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Comment not found');
  const comment = await Comment.findById(req.params.id);
  if (!comment || comment.status === 'removed') return fail(res, 404, 'Comment not found');
  if (String(comment.author) !== String(req.user._id)) return fail(res, 403, 'You can only delete your own comments');

  const hasReplies = await Comment.exists({ parent: comment._id, status: { $ne: 'removed' } });
  if (!hasReplies) {
    await comment.deleteOne();
  } else {
    // Keep a tombstone so the replies below it still make sense.
    comment.status = 'removed';
    comment.body = '';
    comment.bodyHtml = '';
    await comment.save();
  }
  await Post.updateOne({ _id: comment.post, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } });
  res.json({ success: true, message: 'Reply deleted' });
});

// ---------------------------------------------------------------- reports

async function fileReport(req, res, { targetType, Model }) {
  const { reason } = req.body;
  const details = sanitizeSource(req.body.details || '', 500);
  if (!REPORT_REASONS.includes(reason)) return fail(res, 400, 'Choose a reason for the report');

  const target = await Model.findById(req.params.id).select('author status reportsCount title body');
  if (!target || target.status === 'removed') return fail(res, 404, 'This content is not available');
  if (String(target.author) === String(req.user._id)) return fail(res, 400, 'You cannot report your own content');

  try {
    await Report.create({ reporter: req.user._id, targetType, target: target._id, reason, details });
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'You have already reported this content');
    throw err;
  }

  await Model.updateOne({ _id: target._id }, { $inc: { reportsCount: 1 } });
  const pendingReports = await Report.countDocuments({ targetType, target: target._id, status: 'pending' });

  let hidden = false;
  if (pendingReports >= reportHideThreshold() && target.status === 'active') {
    await Model.updateOne({ _id: target._id }, { $set: { status: 'hidden' } });
    hidden = true;
  }

  res.status(201).json({ success: true, data: { reported: true, hidden } });
}

const reportPost = asyncHandler(async (req, res) => fileReport(req, res, { targetType: 'post', Model: Post }));
const reportComment = asyncHandler(async (req, res) => fileReport(req, res, { targetType: 'comment', Model: Comment }));

// ------------------------------------------------------------------- saves

const toggleSavePost = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Post not found');
  const post = await Post.findById(req.params.id).select('title images status').lean();
  if (!post || post.status !== 'active') return fail(res, 404, 'Post not found');

  const existing = await SavedItem.findOne({ user: req.user._id, itemType: 'post', itemId: post._id });
  if (existing) {
    await existing.deleteOne();
    return res.json({ success: true, data: { saved: false } });
  }

  // Name and image are derived from the post, never from the request.
  await SavedItem.create({
    user: req.user._id,
    itemType: 'post',
    itemId: post._id,
    itemName: post.title,
    itemImage: post.images?.[0]?.url || '',
  });
  return res.status(201).json({ success: true, data: { saved: true } });
});

// ---------------------------------------------------------------- profile

const getProfile = asyncHandler(async (req, res) => {
  const handle = String(req.params.username || '').toLowerCase();
  const query = mongoose.isValidObjectId(handle) ? { _id: handle } : { username: handle };
  const user = await User.findOne(query).select(`${AUTHOR_FIELDS} blocked communityBlocked`).lean();
  if (!user) return fail(res, 404, 'Profile not found');

  if (!user.username) await ensureUsername(user);
  const profile = await User.findById(user._id).select(`${AUTHOR_FIELDS} blocked`).lean();
  if (!profile || profile.blocked) return fail(res, 404, 'Profile not found');

  const isOwner = req.user && String(req.user._id) === String(profile._id);

  const visibleStatus = isOwner ? { $ne: 'removed' } : 'active';
  const [posts, comments, postScore, commentScore, totalPosts, totalComments] = await Promise.all([
    Post.find({ author: profile._id, status: visibleStatus })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('board', 'slug name kind')
      .populate('author', AUTHOR_FIELDS)
      .lean(),
    Comment.find({ author: profile._id, status: isOwner ? { $ne: 'removed' } : 'active' })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('post', 'title')
      .lean(),
    Post.aggregate([{ $match: { author: profile._id } }, { $group: { _id: null, total: { $sum: '$score' } } }]),
    Comment.aggregate([{ $match: { author: profile._id } }, { $group: { _id: null, total: { $sum: '$score' } } }]),
    Post.countDocuments({ author: profile._id, status: visibleStatus }),
    Comment.countDocuments({ author: profile._id, status: visibleStatus }),
  ]);

  let savedPosts = [];
  if (isOwner) {
    const saved = await SavedItem.find({ user: profile._id, itemType: 'post' }).sort({ createdAt: -1 }).limit(50).lean();
    const ids = saved.map((item) => item.itemId);
    const savedDocs = await Post.find({ _id: { $in: ids }, status: 'active' })
      .populate('board', 'slug name kind')
      .populate('author', AUTHOR_FIELDS)
      .lean();
    const byId = new Map(savedDocs.map((post) => [String(post._id), post]));
    savedPosts = saved.map((item) => byId.get(String(item.itemId))).filter(Boolean);
  }

  const maps = await viewerMaps(req.user, posts.map((post) => post._id), []);
  const badges = [];
  if (profile.role === 'admin') badges.push('official');
  if (profile.isDemo) badges.push('demo');

  res.json({
    success: true,
    data: {
      profile: {
        ...serializeAuthor(profile),
        isOwner,
        stats: {
          posts: totalPosts,
          comments: totalComments,
          upvotesReceived: (postScore[0]?.total || 0) + (commentScore[0]?.total || 0),
        },
        badges,
      },
      posts: posts.map((post) =>
        serializePost(post, {
          viewer: req.user,
          voted: maps.postVotes.has(String(post._id)),
          saved: maps.saved.has(String(post._id)),
        })
      ),
      comments: comments.map((comment) => ({
        id: String(comment._id),
        body: comment.body,
        score: comment.score,
        createdAt: comment.createdAt,
        post: comment.post ? { id: String(comment.post._id), title: comment.post.title } : null,
      })),
      saved: savedPosts.map((post) => serializePost(post, { viewer: req.user })),
    },
  });
});

// ---------------------------------------------------------------- uploads

const uploadPostImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) return fail(res, 400, 'Choose at least one image to upload');
  if (files.length > LIMITS.maxImages) return fail(res, 400, 'You can attach up to 4 images');

  let alts = req.body.alts;
  if (typeof alts === 'string') {
    try {
      alts = JSON.parse(alts);
    } catch {
      alts = [alts];
    }
  }
  if (!Array.isArray(alts)) return fail(res, 400, 'Alt text is required for every image');
  if (alts.length !== files.length) return fail(res, 400, 'Add alt text for every image');

  const stored = [];
  try {
    for (let index = 0; index < files.length; index += 1) {
      const alt = String(alts[index] || '').trim().slice(0, LIMITS.imageAltMax);
      if (!alt) return fail(res, 400, 'Alt text is required for every image');

      const processed = await processImage(files[index].buffer);
      const saved = await saveImage(processed.buffer);
      const upload = await CommunityUpload.create({
        user: req.user._id,
        url: saved.url,
        publicId: saved.publicId,
        width: processed.width,
        height: processed.height,
        alt,
      });
      stored.push({
        id: String(upload._id),
        url: upload.url,
        publicId: upload.publicId,
        width: upload.width,
        height: upload.height,
        alt: upload.alt,
      });
    }
  } catch (err) {
    // Do not leave orphaned files when a later image in the batch is invalid.
    await Promise.all(stored.map((image) => deleteImage(image.publicId))).catch(() => {});
    await CommunityUpload.deleteMany({ _id: { $in: stored.map((image) => image.id) } }).catch(() => {});
    throw err;
  }

  res.status(201).json({ success: true, storage: storageMode(), data: stored });
});

module.exports = {
  getBoards,
  getBoard,
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  votePost,
  voteComment,
  listComments,
  createComment,
  updateComment,
  deleteComment,
  reportPost,
  reportComment,
  toggleSavePost,
  getProfile,
  uploadPostImages,
  POST_TYPES,
};
