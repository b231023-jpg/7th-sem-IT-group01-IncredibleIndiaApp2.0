const express = require('express');
const { getSharedTrip, getSharedTripQr } = require('../controllers/sharedTripController');
const { optionalProtect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(optionalProtect);
router.get('/trips/:token', getSharedTrip);
router.get('/trips/:token/qr.png', getSharedTripQr);

module.exports = router;
