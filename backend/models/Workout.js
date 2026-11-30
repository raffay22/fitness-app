const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Exercise name is required'],
      trim: true,
    },
    sets: {
      type: Number,
      required: [true, 'Sets are required'],
      min: [0, 'Sets cannot be negative'],
    },
    reps: {
      type: Number,
      required: [true, 'Reps are required'],
      min: [0, 'Reps cannot be negative'],
    },
    weight: {
      type: Number,
      default: 0,
      min: [0, 'Weight cannot be negative'],
    },
  },
  { _id: false }
);

const workoutSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Strength', 'Cardio'],
        message: 'Category must be Strength or Cardio',
      },
    },
    exercises: {
      type: [exerciseSchema],
      default: [],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    durationMinutes: {
      type: Number,
      min: [1, 'Duration must be at least one minute'],
      default: null,
    },
    effort: {
      type: String,
      enum: ['light', 'moderate', 'vigorous'],
      default: 'moderate',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Workout', workoutSchema);
