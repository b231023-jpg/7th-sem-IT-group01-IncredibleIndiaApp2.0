const express = require('express');
const {
  getBoards,
  getBoard,
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  votePost,
  voteComment,
  listComments,
  createComment,
  updateComment,
  deleteComment,
  reportPost,
  reportComment,
  toggleSavePost,
  getProfile,
  uploadPostImages,
} = require('../controllers/communityController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { uploadCommunityImages } = require('../middleware/communityUpload');

const router = express.Router();

// Reading is public; guests can browse every board, post and comment.
router.get('/boards', getBoards);
router.get('/boards/:slug', getBoard);
router.get('/posts', optionalProtect, listPosts);
router.get('/u/:username', optionalProtect, getProfile);
router.get('/posts/:id', optionalProtect, getPost);
router.get('/posts/:id/comments', optionalProtect, listComments);

// Everything below needs a signed-in account.
router.use(protect);
router.post('/uploads', uploadCommunityImages, uploadPostImages);
router.post('/posts', createPost);
router.put('/posts/:id', updatePost);
router.delete('/posts/:id', deletePost);
router.post('/posts/:id/vote', votePost);
router.post('/posts/:id/report', reportPost);
router.post('/posts/:id/save', toggleSavePost);
router.post('/posts/:id/comments', createComment);
router.put('/comments/:id', updateComment);
router.delete('/comments/:id', deleteComment);
router.post('/comments/:id/vote', voteComment);
router.post('/comments/:id/report', reportComment);

module.exports = router;
