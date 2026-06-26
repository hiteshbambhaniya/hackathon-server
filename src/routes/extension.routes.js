const router = require('express').Router();
const { protect, requireRole } = require('../middleware/auth.middleware');
const { getExtensions, getExtensionByName, updateExtensionKB } = require('../controllers/extension.controller');

// Public — for portal dropdown
router.get('/', getExtensions);

// Protected
router.get('/:name', protect, getExtensionByName);

// Admin only
router.put('/:id/kb', protect, requireRole('admin'), updateExtensionKB);

module.exports = router;
