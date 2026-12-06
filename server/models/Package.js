const mongoose = require('mongoose');

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 1200 },
    meals: { type: String, default: '', trim: true, maxlength: 200 },
    stay: { type: String, default: '', trim: true, maxlength: 200 },
  },
  { _id: false }
);

const packageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    durationDays: { type: Number, required: true, min: 1, max: 60 },
    // Price is per traveller in INR. Booking totals are always recalculated
    // on the server from this value; the client never sends an amount.
    priceINR: { type: Number, required: true, min: 0 },
    itinerary: [itineraryDaySchema],
    destinations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Destination' }],
    images: [{ type: String }],
    active: { type: Boolean, default: true },
    // Seed/demo packages are labelled in the UI so nobody mistakes them for
    // an operator-verified live product.
    sampleData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

packageSchema.index({ active: 1, priceINR: 1, durationDays: 1 });
packageSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Package', packageSchema);
