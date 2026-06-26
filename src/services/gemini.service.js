const { getTriageModel, getReplyModel } = require('../config/gemini');
const { buildSystemInstruction, getExtensionKB } = require('./extensionKB.service');
const { getTemporalMode, getTemporalContextBlock } = require('./temporal.service');
const logger = require('../utils/logger');

async function runTriage(ticket) {
  const temporalMode = getTemporalMode();
  const temporalContext = getTemporalContextBlock(temporalMode);
  const systemInstruction = await buildSystemInstruction(temporalContext);

  const triageModel = getTriageModel(systemInstruction);

  const prompt = `Analyse this support ticket:
Token: ${ticket.token}
Source: ${ticket.source}
Extension (if known): ${ticket.extension || 'Not specified'}
Magento Version: ${ticket.magentoVersion || 'Not specified'}
Issue: ${ticket.body}`;

  try {
    const result = await triageModel.generateContent(prompt);
    const triageJson = JSON.parse(result.response.text());
    return { ...triageJson, temporalMode };
  } catch (error) {
    logger.error('Gemini triage failed', { error: error.message, token: ticket.token });
    return {
      priority_rank: 'Medium',
      department_routing: 'Support Ops',
      suggested_response: 'We have received your ticket and will respond shortly.',
      is_self_solvable: false,
      extracted_error_codes: [],
      matched_extension: ticket.extension || 'Unknown',
      extraction_confidence: 'LOW',
      root_cause: 'Triage failed — manual review needed',
      self_serve_links: [],
      temporalMode
    };
  }
}

async function generateReply(ticket, attemptNumber = 1) {
  const kbSection = ticket.matchedExtension
    ? await getExtensionKB(ticket.matchedExtension)
    : null;

  const systemInstruction = `You are a professional Magento 2 support agent.
Write a helpful, empathetic reply to the customer.

Ticket Token: ${ticket.token}
Extension: ${ticket.matchedExtension || 'Unknown'}
Priority: ${ticket.priority || 'Medium'}
Root Cause: ${ticket.rootCause || 'Under investigation'}

${kbSection ? `EXTENSION KB:\n${kbSection}` : ''}

RULES:
- Be professional and friendly
- Include specific troubleshooting steps if possible
- Reference the ticket token
- Attempt #${attemptNumber}: ${attemptNumber > 1 ? 'Try a different approach from previous attempts.' : 'Provide the best initial response.'}`;

  try {
    const replyModel = getReplyModel(systemInstruction);
    const result = await replyModel.generateContent(
      `Generate a support reply for ticket ${ticket.token}. Issue: ${ticket.body}`
    );
    return result.response.text();
  } catch (error) {
    logger.error('Gemini reply generation failed', { error: error.message, token: ticket.token });
    return `Hi ${ticket.clientName},\n\nThank you for reaching out. We've received your ticket (${ticket.token}) and our team is reviewing it. We'll get back to you shortly.\n\nBest regards,\n${process.env.COMPANY_NAME} Support`;
  }
}

module.exports = { runTriage, generateReply };
