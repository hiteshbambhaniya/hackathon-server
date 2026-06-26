const Ticket = require('../models/Ticket');
const { normalisePortalTicket } = require('../services/channelNormaliser.service');
const { generateTCKToken } = require('../utils/tckGenerator');
const { runTriage, generateReply } = require('../services/gemini.service');
const { getTemporalMode } = require('../services/temporal.service');
const { asyncHandler } = require('../utils/helpers');
const logger = require('../utils/logger');

const createTicket = asyncHandler(async (req, res) => {
  const normalised = normalisePortalTicket(req.body);
  const token = await generateTCKToken();

  const ticket = await Ticket.create({
    ...normalised,
    token,
    status: 'open',
    conversation: [{
      role: 'client',
      message: normalised.body,
      channel: 'portal',
      timestamp: new Date()
    }]
  });

  // Run Gemini triage asynchronously (don't block response)
  setImmediate(async () => {
    try {
      const triageResult = await runTriage(ticket);
      await Ticket.findByIdAndUpdate(ticket._id, {
        priority: triageResult.priority_rank,
        department: triageResult.department_routing,
        isSelfSolvable: triageResult.is_self_solvable,
        extractedErrorCodes: triageResult.extracted_error_codes || [],
        matchedExtension: triageResult.matched_extension,
        extractionConfidence: triageResult.extraction_confidence,
        rootCause: triageResult.root_cause,
        temporalMode: triageResult.temporalMode,
        aiTriageJson: triageResult,
        ...(triageResult.temporalMode === 'off-hours' && { status: 'pending-business-hours' })
      });
    } catch (err) {
      logger.error('Background triage failed', { token, error: err.message });
    }
  });

  res.status(201).json({ ticket, tckToken: token, message: 'Ticket submitted successfully' });
});

const getTickets = asyncHandler(async (req, res) => {
  const { status, department, priority, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (department) filter.department = department;
  if (priority) filter.priority = priority;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [tickets, total] = await Promise.all([
    Ticket.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-conversation')
      .lean(),
    Ticket.countDocuments(filter)
  ]);

  res.json({ tickets, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
});

const getTicketById = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).lean();
  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
  res.json({ ticket });
});

const updateTicketStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['in-progress', 'resolved', 'closed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  const update = { status };
  if (status === 'resolved') update.resolvedAt = new Date();

  const ticket = await Ticket.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
  res.json({ ticket });
});

const addReply = asyncHandler(async (req, res) => {
  const { replyText } = req.body;
  if (!replyText) return res.status(400).json({ message: 'replyText is required' });

  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    {
      $push: {
        conversation: {
          role: 'support',
          message: replyText,
          agentName: req.user.name || 'Support',
          channel: 'portal',
          timestamp: new Date()
        }
      },
      status: 'in-progress'
    },
    { new: true }
  );

  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
  res.json({ message: 'Reply added', conversation: ticket.conversation });
});

const generateReplyDraft = asyncHandler(async (req, res) => {
  const attemptNumber = parseInt(req.query.attempt) || 1;
  const ticket = await Ticket.findById(req.params.id).lean();
  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

  const draft = await generateReply(ticket, attemptNumber);
  await Ticket.findByIdAndUpdate(req.params.id, { aiReplyDraft: draft });

  res.json({ draft, attemptNumber });
});

const getConversation = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).select('conversation token').lean();
  if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
  res.json({ conversation: ticket.conversation });
});

module.exports = { createTicket, getTickets, getTicketById, updateTicketStatus, addReply, generateReplyDraft, getConversation };
