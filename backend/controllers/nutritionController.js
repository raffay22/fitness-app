const asyncHandler = require('../middleware/asyncHandler');
const Nutrition = require('../models/Nutrition');

const assignFields = (document, body, fields) => {
  fields.forEach((field) => {
    if (body[field] !== undefined) {
      document[field] = body[field];
    }
  });
};

/**
 * Interpret YYYY-MM-DD as a UTC calendar day for meal queries.
 */
const dayRange = (value) => {
  const day = String(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return null;
  }

  const start = new Date(`${day}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) {
    return null;
  }

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
};

/**
 * GET /api/nutrition
 * List the signed-in user's meals. Optional ?date=YYYY-MM-DD limits one UTC day.
 */
const getMeals = asyncHandler(async (req, res) => {
  const query = { userId: req.user._id };

  if (req.query.date) {
    const range = dayRange(req.query.date);
    if (!range) {
      res.status(400);
      throw new Error('date must be in YYYY-MM-DD format');
    }
    query.date = { $gte: range.start, $lt: range.end };
  }

  const meals = await Nutrition.find(query).sort({ date: -1, createdAt: -1 });
  res.status(200).json(meals);
});

/**
 * POST /api/nutrition
 * Log a meal for the signed-in user. Client userId is ignored.
 */
const createMeal = asyncHandler(async (req, res) => {
  const meal = await Nutrition.create({
    userId: req.user._id,
    mealType: req.body.mealType,
    foodItems: req.body.foodItems,
    calories: req.body.calories,
    macros: req.body.macros,
    date: req.body.date,
  });

  res.status(201).json(meal);
});

/**
 * PUT /api/nutrition/:id
 * Update a meal only when it belongs to the signed-in user.
 */
const updateMeal = asyncHandler(async (req, res) => {
  const meal = await Nutrition.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!meal) {
    res.status(404);
    throw new Error('Meal not found');
  }

  assignFields(meal, req.body, ['mealType', 'foodItems', 'calories', 'date']);

  if (req.body.macros !== undefined) {
    meal.macros = {
      ...(meal.toObject().macros || {}),
      ...req.body.macros,
    };
  }

  const updated = await meal.save();
  res.status(200).json(updated);
});

/**
 * DELETE /api/nutrition/:id
 * Delete a meal only when it belongs to the signed-in user.
 */
const deleteMeal = asyncHandler(async (req, res) => {
  const meal = await Nutrition.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!meal) {
    res.status(404);
    throw new Error('Meal not found');
  }

  res.status(200).json({ message: 'Meal removed', id: meal._id });
});

module.exports = {
  getMeals,
  createMeal,
  updateMeal,
  deleteMeal,
};
