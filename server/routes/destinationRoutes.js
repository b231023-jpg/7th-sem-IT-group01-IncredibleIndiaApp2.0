const express = require('express');
const { getDestinations, getDestinationMeta, getDestinationById } = require('../controllers/destinationController');

const router = express.Router();

router.get('/', getDestinations);
router.get('/meta', getDestinationMeta);
router.get('/:id', getDestinationById);

module.exports = router;
