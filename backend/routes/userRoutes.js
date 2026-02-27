const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authenticate = require('../controllers/authMiddleware');

router.get('/:id', userController.getProfile);
router.post('/:id/follow', authenticate, userController.followUser);
router.put('/profile', authenticate, userController.updateProfile);
router.get('/search', userController.searchUsers);

module.exports = router;
