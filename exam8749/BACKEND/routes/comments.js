const express = require('express');
const router = express.Router();
const commentCtrl = require('../controllers/commentController');
const { ensureAuth } = require('../middleware/authMiddleware');

router.post('/recipes/:id/comments', ensureAuth, commentCtrl.create);

module.exports = router;
