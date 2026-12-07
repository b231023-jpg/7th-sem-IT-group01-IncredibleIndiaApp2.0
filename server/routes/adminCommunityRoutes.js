const express = require('express');
const {
  listModerationQueue,
  moderateItem,
  listBoards,
  createBoard,
  updateBoard,
} = require('../controllers/adminCommunityController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/moderation', listModerationQueue);
router.post('/moderate', moderateItem);
router.get('/boards', listBoards);
router.post('/boards', createBoard);
router.put('/boards/:id', updateBoard);

module.exports = router;
