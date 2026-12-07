const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['traveler', 'provider', 'admin'], default: 'traveler' },
    avatar: { type: String, default: '' },
    // Public community handle. Assigned at registration, or lazily for
    // accounts created before the community existed.
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9_]{3,24}$/,
    },
    preferredLanguage: { type: String, default: 'en' },
    interests: [{ type: String }],
    travelStyle: { type: String, enum: ['solo', 'couple', 'family', 'friends', 'business'], default: 'solo' },
    budgetPreference: { type: String, enum: ['budget', 'moderate', 'premium', 'luxury'], default: 'moderate' },
    // Admins can block an account; a blocked user cannot sign in or use a
    // still-valid token.
    blocked: { type: Boolean, default: false },
    isProvider: { type: Boolean, default: false },
    // Admin moderation: a blocked-from-posting account can still read the
    // community but cannot create posts or comments.
    communityBlocked: { type: Boolean, default: false },
    communityBlockedAt: { type: Date },
    communityBlockedReason: { type: String, default: '', trim: true, maxlength: 300 },
    // Demo accounts created by seedCommunityDemo.js; excluded from real
    // analytics by default and hidden on the public site by unseed.
    isDemo: { type: Boolean, default: false, index: true },
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function matchPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
