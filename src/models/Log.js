const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  type: { type: String, enum: ['email', 'triage', 'system', 'error'], index: true },
  ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', index: true },
  message: String,
  meta: mongoose.Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model('Log', logSchema);
