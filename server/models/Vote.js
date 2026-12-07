const mongoose = require('mongoose');

// One upvote per user per target. Votes are toggled on and off; there is no
// downvote and no weight, so the count always equals the number of voters.
const voteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['post', 'comment'], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

voteSchema.index({ user: 1, targetType: 1, target: 1 }, { unique: true });
voteSchema.index({ targetType: 1, target: 1 });

module.exports = mongoose.model('Vote', voteSchema);
