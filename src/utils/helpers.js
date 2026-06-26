function formatSubject(ticketToken, originalSubject, isReply = false) {
  const prefix = `[${ticketToken}]`;
  const replyPrefix = isReply ? 'Re: ' : '';
  return `${prefix} ${replyPrefix}${originalSubject}`;
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { formatSubject, asyncHandler };
