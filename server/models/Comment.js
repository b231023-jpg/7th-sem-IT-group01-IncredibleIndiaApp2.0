const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null, index: true },
    // 1 = top level, 2 and 3 = replies. Deeper replies are rejected by the API.
    depth: { type: Number, min: 1, max: 3, default: 1 },
    body: { type: String, required: true, maxlength: 3000 },
    bodyHtml: { type: String, default: '', maxlength: 9000 },
    score: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['active', 'hidden', 'removed'], default: 'active', index: true },
    reportsCount: { type: Number, default: 0, min: 0 },
    editedAt: { type: Date },
    isDemo: { type: Boolean, default: false, index: true },
    seedKey: { type: String, unique: true, sparse: true, select: false },
  },
  { timestamps: true }
);

commentSchema.index({ post: 1, status: 1, createdAt: -1 });
commentSchema.index({ post: 1, status: 1, score: -1 });

module.exports = mongoose.model('Comment', commentSchema);
