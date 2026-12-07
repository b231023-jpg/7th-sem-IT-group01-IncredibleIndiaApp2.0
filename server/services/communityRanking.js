// Hot is a Reddit-style decaying score: upvotes compete with age, so a post
// with a few early votes outranks an older post that has the same score.
// Top and New do not need this value.
function computeHotScore(score, createdAt, now = Date.now()) {
  const created = createdAt ? new Date(createdAt).getTime() : now;
  const ageSeconds = Math.max(0, (now - created) / 1000);
  const value = Math.log10(Math.max(Number(score) || 0, 1)) + ageSeconds / 45000;
  return Number(value.toFixed(6));
}

module.exports = { computeHotScore };
