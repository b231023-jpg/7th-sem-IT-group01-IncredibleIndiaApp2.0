const express = require('express');
const { getHotels, getHotelMeta, getHotelById } = require('../controllers/hotelController');

const router = express.Router();

router.get('/', getHotels);
router.get('/meta', getHotelMeta);
router.get('/:id', getHotelById);

module.exports = router;
