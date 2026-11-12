const mongoose = require('mongoose');

const macroSchema = new mongoose.Schema(
  {
    protein: {
      type: Number,
      default: 0,
      min: [0, 'Protein cannot be negative'],
    },
    carbs: {
      type: Number,
      default: 0,
      min: [0, 'Carbs cannot be negative'],
    },
    fats: {
      type: Number,
      default: 0,
      min: [0, 'Fats cannot be negative'],
    },
  },
  { _id: false }
);

const foodItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
    },
    quantity: {
      type: String,
      required: [true, 'Quantity is required'],
      trim: true,
    },
  },
  { _id: false }
);

const nutritionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mealType: {
      type: String,
      required: [true, 'Meal type is required'],
      enum: {
        values: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
        message: 'Meal type must be Breakfast, Lunch, Dinner, or Snack',
      },
    },
    foodItems: {
      type: [foodItemSchema],
      default: [],
    },
    calories: {
      type: Number,
      required: [true, 'Calories are required'],
      min: [0, 'Calories cannot be negative'],
    },
    macros: {
      type: macroSchema,
      default: () => ({}),
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Nutrition', nutritionSchema);
