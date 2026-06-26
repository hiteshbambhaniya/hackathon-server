const router = require('express').Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { getTemporalModeStatus, overrideTemporalMode, getStats, addHoliday } = require('../controllers/admin.controller');

router.use(protect, requireRole('admin'));

router.get('/temporal-mode', getTemporalModeStatus);
router.post('/temporal-mode/override', overrideTemporalMode);
router.get('/stats', getStats);
router.post('/holidays', addHoliday);

module.exports = router;
