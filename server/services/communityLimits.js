// Per-user community rate limits. Counts are read from the content itself, so
// there is no extra counter collection to drift out of sync. Limits are read
// from the environment on every call so tests (and deployments) can tune them
// without a restart-time cache.

function numberEnv(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

const WINDOW_HOUR_MS = 60 * 60 * 1000;
const WINDOW_MINUTE_MS = 60 * 1000;

function isNewAccount(user) {
  const created = user?.createdAt ? new Date(user.createdAt).getTime() : 0;
  return Date.now() - created < 24 * WINDOW_HOUR_MS;
}

function limitsFor(user) {
  const fresh = isNewAccount(user);
  return {
    newAccount: fresh,
    postsPerHour: fresh
      ? numberEnv('COMMUNITY_NEW_POSTS_PER_HOUR', 2)
      : numberEnv('COMMUNITY_POSTS_PER_HOUR', 5),
    commentsPerHour: fresh
      ? numberEnv('COMMUNITY_NEW_COMMENTS_PER_HOUR', 6)
      : numberEnv('COMMUNITY_COMMENTS_PER_HOUR', 20),
    votesPerMinute: fresh
      ? numberEnv('COMMUNITY_NEW_VOTES_PER_MINUTE', 15)
      : numberEnv('COMMUNITY_VOTES_PER_MINUTE', 60),
    linksPerPost: fresh
      ? numberEnv('COMMUNITY_NEW_LINKS_PER_POST', 2)
      : numberEnv('COMMUNITY_LINKS_PER_POST', 5),
    linksPerComment: fresh
      ? numberEnv('COMMUNITY_NEW_LINKS_PER_COMMENT', 1)
      : numberEnv('COMMUNITY_LINKS_PER_COMMENT', 3),
  };
}

function blockedError(user) {
  if (user?.communityBlocked) {
    return {
      status: 403,
      message: 'Posting is blocked on this account. Contact support if you think this is a mistake.',
    };
  }
  return null;
}

function tooMany(resource) {
  return {
    status: 429,
    message: `You are posting too fast. Please wait before adding another ${resource}.`,
  };
}

async function assertCanPost(user, { Post, linkCount = 0 }) {
  const blocked = blockedError(user);
  if (blocked) return blocked;
  const limits = limitsFor(user);
  const since = new Date(Date.now() - WINDOW_HOUR_MS);
  const recent = await Post.countDocuments({ author: user._id, createdAt: { $gte: since } });
  if (recent >= limits.postsPerHour) return tooMany('post');
  if (linkCount > limits.linksPerPost) {
    return {
      status: 400,
      message: `This post has too many links (maximum ${limits.linksPerPost}).`,
    };
  }
  return null;
}

async function assertCanComment(user, { Comment, linkCount = 0 }) {
  const blocked = blockedError(user);
  if (blocked) return blocked;
  const limits = limitsFor(user);
  const since = new Date(Date.now() - WINDOW_HOUR_MS);
  const recent = await Comment.countDocuments({ author: user._id, createdAt: { $gte: since } });
  if (recent >= limits.commentsPerHour) return tooMany('comment');
  if (linkCount > limits.linksPerComment) {
    return {
      status: 400,
      message: `This comment has too many links (maximum ${limits.linksPerComment}).`,
    };
  }
  return null;
}

async function assertCanVote(user, { Vote }) {
  const blocked = blockedError(user);
  if (blocked) return blocked;
  const limits = limitsFor(user);
  const since = new Date(Date.now() - WINDOW_MINUTE_MS);
  const recent = await Vote.countDocuments({ user: user._id, createdAt: { $gte: since } });
  if (recent >= limits.votesPerMinute) {
    return {
      status: 429,
      message: 'You are voting too fast. Please slow down for a moment.',
    };
  }
  return null;
}

function reportHideThreshold() {
  return Math.max(1, numberEnv('COMMUNITY_REPORT_HIDE_THRESHOLD', 3));
}

module.exports = {
  limitsFor,
  isNewAccount,
  assertCanPost,
  assertCanComment,
  assertCanVote,
  reportHideThreshold,
};
