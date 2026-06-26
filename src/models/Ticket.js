const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  role: { type: String, enum: ['client', 'support', 'system'], required: true },
  message: { type: String, required: true },
  agentName: String,
  timestamp: { type: Date, default: Date.now },
  channel: { type: String, enum: ['email', 'portal', 'system'] },
  deliveryMethod: String
}, { _id: true });

const ticketSchema = new mongoose.Schema({
  token: { type: String, unique: true, required: true, index: true },
  source: { type: String, enum: ['email', 'portal'], required: true },
  clientName: String,
  clientEmail: { type: String, required: true, index: true },
  subject: String,
  body: { type: String, required: true },
  extension: String,
  magentoVersion: String,
  extensionVersion: String,
  severity: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'pending-business-hours', 'resolved', 'closed'],
    default: 'open',
    index: true
  },
  priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], index: true },
  department: {
    type: String,
    enum: ['Payments', 'Core Magento Dev', 'Frontend UI', 'Support Ops'],
    index: true
  },
  isSelfSolvable: Boolean,
  extractedErrorCodes: [String],
  matchedExtension: String,
  extractionConfidence: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'] },
  rootCause: String,
  temporalMode: String,
  aiTriageJson: mongoose.Schema.Types.Mixed,
  aiReplyDraft: String,
  conversation: [conversationSchema],
  attachments: [{ filename: String, path: String, mimetype: String }],
  isCritical: { type: Boolean, default: false },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  slaDeadline: Date,
  resolvedAt: Date
}, { timestamps: true });

ticketSchema.index({ clientEmail: 1, status: 1 });
ticketSchema.index({ department: 1, status: 1, priority: 1 });
ticketSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Ticket', ticketSchema);
