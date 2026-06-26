const Ticket = require('../models/Ticket');
const { getTemporalMode } = require('../services/temporal.service');
const { asyncHandler } = require('../utils/helpers');

const getTemporalModeStatus = asyncHandler(async (req, res) => {
  const currentMode = getTemporalMode();
  res.json({ currentMode, override: null, nextBusinessDay: getNextBusinessDay() });
});

const overrideTemporalMode = asyncHandler(async (req, res) => {
  const { mode, until } = req.body;
  if (!['business', 'off-hours'].includes(mode)) {
    return res.status(400).json({ message: 'Mode must be business or off-hours' });
  }
  // In Phase 1 — just acknowledge. Full override persistence in Phase 2.
  res.json({ message: 'Temporal mode override set', mode, until });
});

const getStats = asyncHandler(async (req, res) => {
  const [totalTickets, openTickets, resolvedTickets] = await Promise.all([
    Ticket.countDocuments(),
    Ticket.countDocuments({ status: { $in: ['open', 'in-progress'] } }),
    Ticket.countDocuments({ status: 'resolved' })
  ]);

  res.json({ totalTickets, openTickets, resolvedTickets });
});

const addHoliday = asyncHandler(async (req, res) => {
  const { date, name } = req.body;
  if (!date || !name) return res.status(400).json({ message: 'date and name are required' });
  // In Phase 1 — acknowledge. Full holiday logic in Phase 2.
  res.json({ message: 'Holiday added', date, name });
});

function getNextBusinessDay() {
  const now = new Date();
  const day = now.getDay();
  let daysToAdd = 1;
  if (day === 5) daysToAdd = 3; // Friday → Monday
  if (day === 6) daysToAdd = 2; // Saturday → Monday
  const next = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
  return next.toISOString().split('T')[0];
}

module.exports = { getTemporalModeStatus, overrideTemporalMode, getStats, addHoliday };
