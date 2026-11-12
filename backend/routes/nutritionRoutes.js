const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getMeals,
  createMeal,
  updateMeal,
  deleteMeal,
} = require('../controllers/nutritionController');

const router = express.Router();

router.use(protect);
router.route('/').get(getMeals).post(createMeal);
router.route('/:id').put(updateMeal).delete(deleteMeal);

module.exports = router;
