const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getProgress,
  createProgress,
  updateProgress,
  deleteProgress,
} = require('../controllers/progressController');

const router = express.Router();

router.use(protect);
router.route('/').get(getProgress).post(createProgress);
router.route('/:id').put(updateProgress).delete(deleteProgress);

module.exports = router;
