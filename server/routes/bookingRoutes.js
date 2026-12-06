const express = require('express');
const {
  createBooking,
  getMyBookings,
  getProviderBookings,
  getBookingById,
  updateBookingStatus,
  createBookingPaymentOrder,
  verifyBookingPayment,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/', createBooking);
router.get('/mine', getMyBookings);
router.get('/provider', authorize('provider', 'admin'), getProviderBookings);
router.get('/:id', getBookingById);
router.patch('/:id/status', updateBookingStatus);
router.post('/:id/payment-order', createBookingPaymentOrder);
router.post('/:id/verify-payment', verifyBookingPayment);

module.exports = router;
