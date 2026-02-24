const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { createUser, createUserValidation, getAllUsers } = require('../controllers/userController');

router.post('/', authenticate, authorize('MANAGER'), createUserValidation, createUser);
router.get('/', authenticate, authorize('MANAGER'), getAllUsers);

module.exports = router;
