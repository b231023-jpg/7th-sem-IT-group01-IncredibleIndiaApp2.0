const express = require('express');
const {
  createTrip,
  getMyTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  getTripShare,
  updateTripShare,
  regenerateTripShare,
} = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/', createTrip);
router.get('/', getMyTrips);
router.get('/:id/share', getTripShare);
router.put('/:id/share', updateTripShare);
router.post('/:id/share/regenerate', regenerateTripShare);
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);

module.exports = router;
