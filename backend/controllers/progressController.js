const asyncHandler = require('../middleware/asyncHandler');
const Progress = require('../models/Progress');

/**
 * GET /api/progress
 * Historical entries for the signed-in user, oldest date first for charts.
 */
const getProgress = asyncHandler(async (req, res) => {
  const entries = await Progress.find({ userId: req.user._id }).sort({ date: 1 });
  res.status(200).json(entries);
});

/**
 * POST /api/progress
 * Save a weight and measurement entry. Client userId is ignored.
 */
const createProgress = asyncHandler(async (req, res) => {
  const entry = await Progress.create({
    userId: req.user._id,
    weight: req.body.weight,
    bodyMeasurements: req.body.bodyMeasurements,
    date: req.body.date,
  });

  res.status(201).json(entry);
});

/**
 * PUT /api/progress/:id
 * Update an entry only when it belongs to the signed-in user.
 */
const updateProgress = asyncHandler(async (req, res) => {
  const entry = await Progress.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!entry) {
    res.status(404);
    throw new Error('Progress entry not found');
  }

  if (req.body.weight !== undefined) {
    entry.weight = req.body.weight;
  }

  if (req.body.date !== undefined) {
    entry.date = req.body.date;
  }

  if (req.body.bodyMeasurements !== undefined) {
    entry.bodyMeasurements = {
      ...(entry.toObject().bodyMeasurements || {}),
      ...req.body.bodyMeasurements,
    };
  }

  const updated = await entry.save();
  res.status(200).json(updated);
});

/**
 * DELETE /api/progress/:id
 * Delete an entry only when it belongs to the signed-in user.
 */
const deleteProgress = asyncHandler(async (req, res) => {
  const entry = await Progress.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!entry) {
    res.status(404);
    throw new Error('Progress entry not found');
  }

  res.status(200).json({ message: 'Progress entry removed', id: entry._id });
});

module.exports = {
  getProgress,
  createProgress,
  updateProgress,
  deleteProgress,
};
