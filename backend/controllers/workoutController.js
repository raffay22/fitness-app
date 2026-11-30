const asyncHandler = require('../middleware/asyncHandler');
const Workout = require('../models/Workout');

const assignFields = (document, body, fields) => {
  fields.forEach((field) => {
    if (body[field] !== undefined) {
      document[field] = body[field];
    }
  });
};

/**
 * GET /api/workouts
 * List the signed-in user's workouts, newest date first.
 */
const getWorkouts = asyncHandler(async (req, res) => {
  const workouts = await Workout.find({ userId: req.user._id }).sort({ date: -1 });
  res.status(200).json(workouts);
});

/**
 * POST /api/workouts
 * Create a workout owned by the signed-in user. Client userId is ignored.
 */
const createWorkout = asyncHandler(async (req, res) => {
  const workout = await Workout.create({
    userId: req.user._id,
    title: req.body.title,
    category: req.body.category,
    exercises: req.body.exercises,
    date: req.body.date,
    durationMinutes: req.body.durationMinutes,
    effort: req.body.effort,
    notes: req.body.notes,
  });

  res.status(201).json(workout);
});

/**
 * PUT /api/workouts/:id
 * Update a workout only when it belongs to the signed-in user.
 */
const updateWorkout = asyncHandler(async (req, res) => {
  const workout = await Workout.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!workout) {
    res.status(404);
    throw new Error('Workout not found');
  }

  assignFields(workout, req.body, [
    'title',
    'category',
    'exercises',
    'date',
    'durationMinutes',
    'effort',
    'notes',
  ]);
  const updated = await workout.save();
  res.status(200).json(updated);
});

/**
 * DELETE /api/workouts/:id
 * Delete a workout only when it belongs to the signed-in user.
 */
const deleteWorkout = asyncHandler(async (req, res) => {
  const workout = await Workout.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!workout) {
    res.status(404);
    throw new Error('Workout not found');
  }

  res.status(200).json({ message: 'Workout removed', id: workout._id });
});

module.exports = {
  getWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout,
};
