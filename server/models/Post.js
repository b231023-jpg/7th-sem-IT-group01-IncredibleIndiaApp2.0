const mongoose = require('mongoose');

const postImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 600 },
    publicId: { type: String, default: '', trim: true, maxlength: 300 },
    width: { type: Number, default: 0, min: 0 },
    height: { type: Number, default: 0, min: 0 },
    alt: { type: String, required: true, trim: true, maxlength: 300 },
    credit: { type: String, default: '', trim: true, maxlength: 300 },
    creditUrl: { type: String, default: '', trim: true, maxlength: 600 },
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    board: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true, index: true },
    type: {
      type: String,
      enum: ['story', 'question', 'tip', 'photo', 'trip-report'],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    // Plain source text as the author typed it. Rendered into bodyHtml by the
    // server; raw HTML is never stored in bodyHtml.
    body: { type: String, required: true, maxlength: 10000 },
    bodyHtml: { type: String, default: '', maxlength: 30000 },
    images: { type: [postImageSchema], default: [] },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
    destinationName: { type: String, default: '', trim: true, maxlength: 120 },
    language: { type: String, default: 'en', trim: true, maxlength: 8 },
    score: { type: Number, default: 0, min: 0 },
    commentsCount: { type: Number, default: 0, min: 0 },
    hotScore: { type: Number, default: 0, index: true },
    status: { type: String, enum: ['active', 'hidden', 'removed'], default: 'active', index: true },
    reportsCount: { type: Number, default: 0, min: 0 },
    editedAt: { type: Date },
    official: { type: Boolean, default: false },
    // Shared trip attached to a trip report (E2). Only public share tokens are
    // ever stored here; the API re-checks the trip on read.
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    tripToken: { type: String, default: '', trim: true, maxlength: 128 },
    isDemo: { type: Boolean, default: false, index: true },
    // Idempotency key for the seed scripts, never exposed to clients.
    seedKey: { type: String, unique: true, sparse: true, select: false },
  },
  { timestamps: true }
);

postSchema.index({ status: 1, board: 1, hotScore: -1, createdAt: -1 });
postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ status: 1, score: -1, createdAt: -1 });
postSchema.index({ status: 1, language: 1, createdAt: -1 });
postSchema.index({ status: 1, type: 1, createdAt: -1 });
// `language` on a post is the author's content language (en, hi, bn, ta…),
// not a MongoDB text-search language. MongoDB treats a field named `language`
// as the text index language override by default, which rejects languages it
// does not support. Point the override at an unused field and index without
// stemming so every supported UI language can be posted and searched.
postSchema.index(
  { title: 'text', body: 'text' },
  {
    weights: { title: 5, body: 1 },
    name: 'post_text',
    default_language: 'none',
    language_override: 'searchLanguage',
  }
);

module.exports = mongoose.model('Post', postSchema);
