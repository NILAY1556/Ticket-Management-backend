const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { editComment, editCommentValidation, deleteComment } = require('../controllers/commentController');

router.patch('/:id', authenticate, editCommentValidation, editComment);
router.delete('/:id', authenticate, deleteComment);

module.exports = router;
