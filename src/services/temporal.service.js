const temporalConfig = require('../config/temporal');

function getTemporalMode() {
  const now = new Date();
  // Convert to IST
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);

  const hour = istNow.getHours();
  const day = istNow.getDay(); // 0=Sun, 1=Mon...6=Sat

  // Saturday: partial day
  if (day === 6) {
    if (hour >= temporalConfig.bizStartHour && hour < temporalConfig.bizSatEndHour) {
      return 'business-hours';
    }
    return 'off-hours';
  }

  // Sunday: always off-hours
  if (day === 0) return 'off-hours';

  // Weekday check
  if (temporalConfig.bizDays.includes(day)) {
    if (hour >= temporalConfig.bizStartHour && hour < temporalConfig.bizEndHour) {
      return 'business-hours';
    }
  }

  return 'off-hours';
}

function getTemporalContextBlock(mode) {
  if (mode === 'business-hours') {
    return `TEMPORAL MODE: business-hours
Support staff are online. Generate detailed triage + reply drafts.
Do NOT auto-send replies. Staff will review and send manually.`;
  }

  return `TEMPORAL MODE: off-hours
Support staff are offline. Generate acknowledgement response only.
Set status to pending-business-hours. Include next business day info.`;
}

module.exports = { getTemporalMode, getTemporalContextBlock };
