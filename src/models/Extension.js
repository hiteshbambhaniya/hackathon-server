const mongoose = require('mongoose');

const extensionSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, index: true },
  displayName: String,
  vendor: String,
  category: String,
  department: { type: String, enum: ['Payments', 'Core Magento Dev', 'Frontend UI', 'Support Ops'] },
  versions: [String],
  knowledgeBase: { type: String, required: true },
  errorCodes: [{ code: String, description: String, severity: String, selfServeUrl: String }],
  selfServeLinks: [{ label: String, url: String }],
  magentoCompatibility: [String],
  priority: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Extension', extensionSchema);
