function normalisePortalTicket(body) {
  return {
    source: 'portal',
    clientName: body.name,
    clientEmail: body.email,
    subject: `${body.extension || 'General'} — ${(body.description || '').substring(0, 50)}`,
    body: body.description,
    extension: body.extension || null,
    magentoVersion: body.magentoVersion || null,
    extensionVersion: body.extensionVersion || null,
    severity: body.severity || 'Medium',
    attachments: body.attachments || []
  };
}

function normaliseEmailTicket(parsed) {
  const text = parsed.text || '';
  const magentoVersionMatch = text.match(/magento\s*(2\.\d+\.\d+)/i);
  const extensionVersionMatch = text.match(/v(\d+\.\d+\.\d+)/i);

  return {
    source: 'email',
    clientName: parsed.from?.value?.[0]?.name || parsed.from?.value?.[0]?.address?.split('@')[0] || 'Unknown',
    clientEmail: parsed.from?.value?.[0]?.address || '',
    subject: parsed.subject || 'Support Request',
    body: text,
    extension: null,
    magentoVersion: magentoVersionMatch ? magentoVersionMatch[1] : null,
    extensionVersion: extensionVersionMatch ? extensionVersionMatch[1] : null,
    severity: 'Medium',
    attachments: parsed.attachments || []
  };
}

module.exports = { normalisePortalTicket, normaliseEmailTicket };
