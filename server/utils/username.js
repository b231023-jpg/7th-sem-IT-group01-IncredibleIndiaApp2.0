const User = require('../models/User');

function baseUsername(name) {
  const cleaned = String(name || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 20);
  return cleaned.length >= 3 ? cleaned : `traveller_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Community profile URLs use /community/u/:username. Names are not unique and
 * may contain any script, so a slug is derived and made unique here. Existing
 * accounts get one lazily the first time they post or open a profile.
 */
async function generateUniqueUsername(name, Model = User) {
  const root = baseUsername(name);
  let candidate = root;
  let n = 1;
  // Bounded loop: 25 attempts is far more than a real name collision needs.
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const existing = await Model.findOne({ username: candidate }).select('_id').lean();
    if (!existing) return candidate;
    n += 1;
    candidate = `${root.slice(0, 22)}_${n}`.slice(0, 24);
  }
  return `${root.slice(0, 15)}_${Date.now().toString(36)}`.slice(0, 24);
}

async function ensureUsername(user, Model = User) {
  if (!user) return null;
  if (user.username) return user.username;
  const username = await generateUniqueUsername(user.name, Model);
  try {
    await Model.updateOne({ _id: user._id, username: { $exists: false } }, { $set: { username } });
  } catch {
    // A concurrent request may have won the race; read the stored value back.
  }
  const stored = await Model.findById(user._id).select('username').lean();
  return stored?.username || username;
}

module.exports = { generateUniqueUsername, ensureUsername };
