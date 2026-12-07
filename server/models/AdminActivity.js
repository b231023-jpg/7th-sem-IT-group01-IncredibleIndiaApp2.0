const mongoose = require('mongoose');

// Append-only record of privileged changes. Written by admin actions only;
// there is no update/delete route for it.
const adminActivitySchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    actorName: { type: String, required: true, trim: true, maxlength: 120 },
    action: { type: String, required: true, trim: true, maxlength: 80 },
    targetType: {
      type: String,
      enum: ['destination', 'package', 'booking', 'user', 'business', 'review', 'post', 'comment', 'board'],
      required: true,
    },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    targetLabel: { type: String, default: '', trim: true, maxlength: 200 },
    detail: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

adminActivitySchema.index({ createdAt: -1 });

module.exports = mongoose.model('AdminActivity', adminActivitySchema);
