const mongoose = require('mongoose');

const REPORT_REASONS = ['spam', 'harassment', 'misinformation', 'off-topic', 'other'];

const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['post', 'comment'], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    details: { type: String, default: '', trim: true, maxlength: 500 },
    status: { type: String, enum: ['pending', 'actioned', 'dismissed'], default: 'pending', index: true },
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    handledAt: { type: Date },
    isDemo: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

reportSchema.index({ reporter: 1, targetType: 1, target: 1 }, { unique: true });
reportSchema.index({ targetType: 1, target: 1, status: 1 });

module.exports = { Report: mongoose.model('Report', reportSchema), REPORT_REASONS };
