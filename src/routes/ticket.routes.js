const router = require('express').Router();
const { protect } = require('../middleware/auth.middleware');
const { ticketSubmitLimiter } = require('../middleware/rateLimiter');
const { validateTicketSubmission } = require('../middleware/validate.middleware');
const {
  createTicket,
  getTickets,
  getTicketById,
  updateTicketStatus,
  addReply,
  generateReplyDraft,
  getConversation
} = require('../controllers/ticket.controller');

// Public — clients submit tickets
router.post('/', ticketSubmitLimiter, validateTicketSubmission, createTicket);

// Protected — support staff
router.get('/', protect, getTickets);
router.get('/:id', protect, getTicketById);
router.patch('/:id/status', protect, updateTicketStatus);
router.post('/:id/reply', protect, addReply);
router.post('/:id/generate-reply', protect, generateReplyDraft);
router.get('/:id/conversation', protect, getConversation);

module.exports = router;
