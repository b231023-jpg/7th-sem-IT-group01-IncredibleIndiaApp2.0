const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    city: { type: String, default: '', trim: true, maxlength: 100 },
    venue: { type: String, default: '', trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, default: 'cultural', enum: ['cultural', 'religious', 'music', 'craft', 'food', 'nature'] },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    dateStatus: { type: String, required: true, enum: ['confirmed', 'estimated'] },
    sourceName: { type: String, required: true, trim: true, maxlength: 160 },
    sourceUrl: {
      type: String,
      required: true,
      trim: true,
      match: [/^https:\/\//, 'Source URL must use HTTPS'],
    },
    sourceNote: { type: String, default: '', trim: true, maxlength: 500 },
    lastVerifiedAt: { type: Date, required: true },
  },
  { timestamps: true }
);

eventSchema.index({ startDate: 1, endDate: 1 });
eventSchema.index({ state: 1, startDate: 1 });
eventSchema.pre('validate', function validateDateRange(next) {
  if (this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date cannot be before the start date');
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);
