const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  createTicket, createTicketValidation,
  getTickets,
  assignTicket, assignTicketValidation,
  updateTicketStatus, updateStatusValidation,
  deleteTicket,
} = require('../controllers/ticketController');
const { addComment, addCommentValidation, getComments } = require('../controllers/commentController');

router.post('/', authenticate, authorize('MANAGER', 'USER'), createTicketValidation, createTicket);
router.get('/', authenticate, getTickets);
router.patch('/:id/assign', authenticate, authorize('MANAGER', 'SUPPORT'), assignTicketValidation, assignTicket);
router.patch('/:id/status', authenticate, authorize('MANAGER', 'SUPPORT'), updateStatusValidation, updateTicketStatus);
router.delete('/:id', authenticate, authorize('MANAGER'), deleteTicket);
router.post('/:id/comments', authenticate, addCommentValidation, addComment);
router.get('/:id/comments', authenticate, getComments);

module.exports = router;
