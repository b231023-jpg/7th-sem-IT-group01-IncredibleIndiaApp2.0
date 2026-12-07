const mongoose = require('mongoose');

// A community board groups posts either by Indian state/UT or by travel
// theme. Boards are managed by admins; nothing here is user supplied.
const boardSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 60 },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    kind: { type: String, enum: ['state', 'theme'], required: true, index: true },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    rules: [{ type: String, trim: true, maxlength: 240 }],
    official: { type: Boolean, default: false },
    archived: { type: Boolean, default: false, index: true },
    followersCount: { type: Number, default: 0, min: 0 },
    postsCount: { type: Number, default: 0, min: 0 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

boardSchema.index({ kind: 1, order: 1, name: 1 });

module.exports = mongoose.model('Board', boardSchema);
