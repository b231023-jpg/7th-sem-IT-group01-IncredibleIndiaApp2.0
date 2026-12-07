const mongoose = require('mongoose');

// Every uploaded image is recorded so a post can only reference images its
// author uploaded (and each one only once). Files on disk/Cloudinary are
// addressed by publicId; the URL is never taken from the client.
const communityUploadSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    url: { type: String, required: true, trim: true, maxlength: 600 },
    publicId: { type: String, required: true, trim: true, maxlength: 300 },
    width: { type: Number, default: 0, min: 0 },
    height: { type: Number, default: 0, min: 0 },
    alt: { type: String, required: true, trim: true, maxlength: 300 },
    credit: { type: String, default: '', trim: true, maxlength: 300 },
    creditUrl: { type: String, default: '', trim: true, maxlength: 600 },
    usedByPost: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

communityUploadSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('CommunityUpload', communityUploadSchema);
