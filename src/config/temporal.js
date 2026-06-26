// Business hours configuration (IST)
const temporalConfig = {
  bizStartHour: parseInt(process.env.BIZ_START_HOUR) || 9,
  bizEndHour: parseInt(process.env.BIZ_END_HOUR) || 18,
  bizDays: (process.env.BIZ_DAYS || '1,2,3,4,5').split(',').map(Number),
  bizSatEndHour: parseInt(process.env.BIZ_SAT_END_HOUR) || 14,
  timezone: 'Asia/Kolkata'
};

module.exports = temporalConfig;
