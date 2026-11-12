const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout,
} = require('../controllers/workoutController');

const router = express.Router();

router.use(protect);
router.route('/').get(getWorkouts).post(createWorkout);
router.route('/:id').put(updateWorkout).delete(deleteWorkout);

module.exports = router;
