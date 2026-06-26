const Extension = require('../models/Extension');

async function buildSystemInstruction(temporalContext = '') {
  const extensions = await Extension.find({ isActive: true })
    .sort({ priority: -1 })
    .limit(20)
    .lean();

  const kbSections = extensions.map(ext => {
    const errorSection = ext.errorCodes?.length
      ? `\nKnown Error Codes:\n${ext.errorCodes.map(e => `- ${e.code}: ${e.description} (${e.severity})`).join('\n')}`
      : '';

    return `## ${ext.displayName || ext.name}
Category: ${ext.category || 'General'}
Department: ${ext.department}
${ext.knowledgeBase}
${errorSection}`;
  }).join('\n\n---\n\n');

  return `You are an AI support triage agent for a Magento 2 extension company.

ROLE: Analyse incoming support tickets, determine priority, route to correct department, identify the extension, and generate a helpful reply draft.

${temporalContext}

RULES:
- Always return valid JSON matching the required schema
- Never hallucinate extension names — only match from the KB below
- If unsure about extension, set extraction_confidence to LOW
- Priority is High if: payment failures, checkout broken, data loss, security issues
- Priority is Low if: cosmetic, feature request, documentation question
- department_routing must exactly match one of: Core Magento Dev, Payments, Frontend UI, Support Ops

EXTENSION KNOWLEDGE BASE:
${kbSections}`;
}

async function getExtensionKB(extensionName) {
  const ext = await Extension.findOne({ name: extensionName, isActive: true }).lean();
  return ext ? ext.knowledgeBase : null;
}

module.exports = { buildSystemInstruction, getExtensionKB };
