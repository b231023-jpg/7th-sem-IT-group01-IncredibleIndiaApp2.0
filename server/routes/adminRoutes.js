const express = require('express');
const {
  getStats,
  listDestinations,
  createDestination,
  updateDestination,
  setDestinationPublished,
  deleteDestination,
  listPackages,
  createPackage,
  updatePackage,
  setPackageActive,
  deletePackage,
  listBookings,
  updateBookingStatus,
  exportBookingsCsv,
  listUsers,
  updateUserRole,
  setUserBlocked,
  listAllBusinesses,
  updateBusinessStatus,
  listReviews,
  setReviewHidden,
  deleteReview,
  listActivity,
} = require('../controllers/adminController');
const { listFeedback, updateFeedback } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

// Dashboard
router.get('/stats', getStats);
router.get('/activity', listActivity);
router.get('/bookings/export', exportBookingsCsv);

// Users
router.get('/users', listUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/blocked', setUserBlocked);

// Businesses
router.get('/businesses', listAllBusinesses);
router.put('/businesses/:id/status', updateBusinessStatus);

// Destinations
router.get('/destinations', listDestinations);
router.post('/destinations', createDestination);
router.put('/destinations/:id', updateDestination);
router.put('/destinations/:id/published', setDestinationPublished);
router.delete('/destinations/:id', deleteDestination);

// Packages
router.get('/packages', listPackages);
router.post('/packages', createPackage);
router.put('/packages/:id', updatePackage);
router.put('/packages/:id/active', setPackageActive);
router.delete('/packages/:id', deletePackage);

// Bookings
router.get('/bookings', listBookings);
router.patch('/bookings/:id/status', updateBookingStatus);

// Reviews
router.get('/reviews', listReviews);
router.put('/reviews/:id/hidden', setReviewHidden);
router.delete('/reviews/:id', deleteReview);

// Feedback
router.get('/feedback', listFeedback);
router.put('/feedback/:id', updateFeedback);

module.exports = router;
