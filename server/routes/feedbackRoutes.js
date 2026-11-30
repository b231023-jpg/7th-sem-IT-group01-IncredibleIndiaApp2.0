const express = require('express');
const rateLimit = require('express-rate-limit');
const { createFeedback } = require('../controllers/feedbackController');

const router = express.Router();
const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages. Please try again later.' },
});

router.post('/', feedbackLimiter, createFeedback);

module.exports = router;
