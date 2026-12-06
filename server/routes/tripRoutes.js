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
  getTripBudget,
  setTripParticipants,
  addTripExpense,
  deleteTripExpense,
  setTripPacking,
  reorderTripItinerary,
} = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/', createTrip);
router.get('/', getMyTrips);
router.get('/:id/share', getTripShare);
router.put('/:id/share', updateTripShare);
router.post('/:id/share/regenerate', regenerateTripShare);
router.get('/:id/budget', getTripBudget);
router.put('/:id/participants', setTripParticipants);
router.post('/:id/expenses', addTripExpense);
router.delete('/:id/expenses/:expenseId', deleteTripExpense);
router.put('/:id/packing', setTripPacking);
router.put('/:id/itinerary/order', reorderTripItinerary);
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);

module.exports = router;
