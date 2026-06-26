const Extension = require('../models/Extension');
const { asyncHandler } = require('../utils/helpers');

const getExtensions = asyncHandler(async (req, res) => {
  const extensions = await Extension.find({ isActive: true })
    .select('name displayName category department')
    .sort({ priority: -1 })
    .lean();
  res.json({ extensions });
});

const getExtensionByName = asyncHandler(async (req, res) => {
  const extension = await Extension.findOne({ name: req.params.name }).lean();
  if (!extension) return res.status(404).json({ message: 'Extension not found' });
  res.json({ extension });
});

const updateExtensionKB = asyncHandler(async (req, res) => {
  const { knowledgeBase } = req.body;
  if (!knowledgeBase) return res.status(400).json({ message: 'knowledgeBase is required' });

  const extension = await Extension.findByIdAndUpdate(
    req.params.id,
    { knowledgeBase },
    { new: true }
  );
  if (!extension) return res.status(404).json({ message: 'Extension not found' });
  res.json({ extension });
});

module.exports = { getExtensions, getExtensionByName, updateExtensionKB };
