const mongoose = require('mongoose');

const guideAvailabilitySchema = new mongoose.Schema(
  {
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    // YYYY-MM-DD in the guide's local calendar. Stored as a string so a date
    // does not shift when the server or traveller is in another timezone.
    dateKey: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    status: { type: String, enum: ['available', 'unavailable'], default: 'available' },
    note: { type: String, default: '', trim: true, maxlength: 200 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

guideAvailabilitySchema.index({ business: 1, dateKey: 1 }, { unique: true });

module.exports = mongoose.model('GuideAvailability', guideAvailabilitySchema);
