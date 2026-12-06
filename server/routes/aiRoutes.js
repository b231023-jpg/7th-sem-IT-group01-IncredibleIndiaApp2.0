const express = require('express');
const { planTrip, recommend, chat } = require('../controllers/aiController');
const { optionalProtect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/plan-trip', planTrip);
router.post('/recommend', optionalProtect, recommend);
router.post('/chat', chat);

module.exports = router;
