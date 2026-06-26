const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const TRIAGE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    priority_rank: { type: 'STRING', enum: ['High', 'Medium', 'Low'] },
    department_routing: {
      type: 'STRING',
      enum: ['Core Magento Dev', 'Payments', 'Frontend UI', 'Support Ops']
    },
    suggested_response: { type: 'STRING' },
    is_self_solvable: { type: 'BOOLEAN' },
    extracted_error_codes: { type: 'ARRAY', items: { type: 'STRING' } },
    matched_extension: { type: 'STRING' },
    extraction_confidence: { type: 'STRING', enum: ['HIGH', 'MEDIUM', 'LOW'] },
    root_cause: { type: 'STRING' },
    self_serve_links: { type: 'ARRAY', items: { type: 'STRING' } }
  },
  required: ['priority_rank', 'department_routing', 'suggested_response']
};

function getTriageModel(systemInstruction) {
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction,
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: TRIAGE_SCHEMA
    }
  });
}

function getReplyModel(systemInstruction) {
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction
  });
}

module.exports = { genAI, getTriageModel, getReplyModel, TRIAGE_SCHEMA };
