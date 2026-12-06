const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    at: { type: Date, default: Date.now },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { _id: false }
);

const paymentSchema = new mongoose.Schema(
  {
    provider: { type: String, enum: ['razorpay'], default: 'razorpay' },
    orderId: { type: String, default: '' },
    paymentId: { type: String, default: '' },
    signature: { type: String, default: '' },
    status: { type: String, enum: ['not_configured', 'created', 'paid', 'failed'], default: 'not_configured' },
    paidAt: { type: Date },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['package', 'guide'], required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package' },
    business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business' },
    // Snapshot of the product name so old bookings still read correctly if a
    // listing is renamed later.
    itemName: { type: String, required: true, trim: true, maxlength: 200 },
    travelers: { type: Number, required: true, min: 1, max: 30 },
    travelDate: { type: Date, required: true },
    // Always computed on the server from the package/guide price.
    amountINR: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'requested', 'accepted', 'declined', 'completed'],
      default: 'pending',
    },
    contactNote: { type: String, default: '', trim: true, maxlength: 1000 },
    payment: { type: paymentSchema, default: () => ({}) },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ business: 1, travelDate: 1, status: 1 });
bookingSchema.index({ package: 1, travelDate: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
