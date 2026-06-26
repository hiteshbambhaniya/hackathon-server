const Counter = require('../models/Counter');

async function generateTCKToken() {
  const counter = await Counter.findByIdAndUpdate(
    'ticket_token',
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `TCK-${counter.seq}`;
}

module.exports = { generateTCKToken };
