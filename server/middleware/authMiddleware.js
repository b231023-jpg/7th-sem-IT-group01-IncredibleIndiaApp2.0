const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token provided');
  }

  let user;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    user = await User.findById(decoded.id).select('-password');
  } catch (err) {
    res.status(401);
    throw new Error('Not authorized, token invalid or expired');
  }

  if (!user) {
    res.status(401);
    throw new Error('Not authorized, user not found');
  }
  // Keep the 403 distinct from an invalid token so the client can show why.
  if (user.blocked) {
    res.status(403);
    throw new Error('This account has been blocked. Contact support if you think this is a mistake.');
  }

  req.user = user;
  next();
});

/**
 * Attach req.user when a valid token is present, but never reject the
 * request when it is missing or invalid. Used by public share endpoints so
 * a private trip can still be previewed by its owner while anonymous
 * visitors get a generic "not found" response.
 */
const optionalProtect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (user) req.user = user;
  } catch {
    // Invalid/expired token: continue as an anonymous visitor.
  }
  return next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    res.status(403);
    throw new Error(`Not authorized. Requires role: ${roles.join(', ')}`);
  }
  next();
};

module.exports = { protect, optionalProtect, authorize };
