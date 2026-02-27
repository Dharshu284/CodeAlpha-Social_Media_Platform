const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authenticate = require('../controllers/authMiddleware');

router.post('/', authenticate, postController.createPost);
router.get('/', postController.getAllPosts);
router.get('/feed', authenticate, postController.getFollowingPosts);
router.get('/saved', authenticate, postController.getSavedPosts);
router.post('/:id/like', authenticate, postController.likePost);
router.post('/:id/comment', authenticate, postController.addComment);
router.post('/:id/save', authenticate, postController.savePost);
router.put('/:id', authenticate, postController.updatePost);
router.delete('/:id', authenticate, postController.deletePost);

module.exports = router;
