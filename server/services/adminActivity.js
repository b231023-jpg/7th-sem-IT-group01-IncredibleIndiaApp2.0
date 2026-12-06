const AdminActivity = require('../models/AdminActivity');

/**
 * Record who changed what and when. Logging must never fail the admin action
 * itself, so write errors are swallowed and reported to the server log.
 */
async function recordAdminActivity(req, { action, targetType, targetId, targetLabel = '', detail = '' }) {
  try {
    if (!req.user) return;
    await AdminActivity.create({
      actor: req.user._id,
      actorName: req.user.name,
      action,
      targetType,
      targetId,
      targetLabel: String(targetLabel || '').slice(0, 200),
      detail: String(detail || '').slice(0, 500),
    });
  } catch (err) {
    console.error('admin activity log failed:', err.message);
  }
}

module.exports = { recordAdminActivity };
