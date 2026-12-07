const mongoose = require('mongoose');

const dayPlanSchema = new mongoose.Schema(
  {
    day: Number,
    morning: { title: String, description: String, cost: Number },
    afternoon: { title: String, description: String, cost: Number },
    evening: { title: String, description: String, cost: Number },
    suggestedHotel: String,
    estimatedDistanceKm: Number,
    localTip: String,
  },
  { _id: false }
);

const participantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
  },
  { timestamps: false }
);

const expenseSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 120 },
    amountINR: { type: Number, required: true, min: 0, max: 10000000 },
    // Reference to a participant subdocument id; the API validates it.
    paidBy: { type: mongoose.Schema.Types.ObjectId, required: true },
    // Empty means "split across every participant".
    sharedWith: [{ type: mongoose.Schema.Types.ObjectId }],
  },
  { timestamps: true }
);

const packingItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    checked: { type: Boolean, default: false },
  },
  { timestamps: false }
);

const tripSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
    destinationName: { type: String, required: true },
    title: { type: String, required: true },
    startDate: { type: Date },
    endDate: { type: Date },
    travelers: { type: Number, default: 1 },
    budgetTier: { type: String, enum: ['budget', 'moderate', 'premium', 'luxury'], default: 'moderate' },
    estimatedTotalCostINR: { type: Number, default: 0 },
    interests: [{ type: String }],
    travelStyle: { type: String, default: 'solo' },
    itinerary: [dayPlanSchema],
    status: { type: String, enum: ['upcoming', 'completed', 'cancelled'], default: 'upcoming' },
    safetyNotes: { type: String, default: '' },
    // Planning tools. Order of itinerary is the array order below; `day` is
    // kept in sync by the reorder endpoint so both always agree.
    participants: [participantSchema],
    expenses: [expenseSchema],
    packingList: [packingItemSchema],
    generatedBy: { type: String, enum: ['local-engine', 'external-ai'], default: 'local-engine' },
    // Trip sharing. A share link is only live while shareEnabled is true.
    // shareVisibility controls whether anyone with the link can open it
    // ('link') or only the owner/an admin ('private').
    shareEnabled: { type: Boolean, default: false },
    shareVisibility: { type: String, enum: ['private', 'link'], default: 'private' },
    shareToken: { type: String, unique: true, sparse: true },
    shareUpdatedAt: { type: Date },
    // Demo content created by seedCommunityDemo.js. Excluded from analytics by
    // default and removed by `npm run unseed:community-demo`.
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Trip', tripSchema);
