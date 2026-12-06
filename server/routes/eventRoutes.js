const express = require('express');
const { listEvents, getEventMeta } = require('../controllers/eventController');

const router = express.Router();

router.get('/meta', getEventMeta);
router.get('/', listEvents);

module.exports = router;
