const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema(
  {
    chest: { type: Number, min: [0, 'Chest cannot be negative'] },
    waist: { type: Number, min: [0, 'Waist cannot be negative'] },
    hips: { type: Number, min: [0, 'Hips cannot be negative'] },
    arms: { type: Number, min: [0, 'Arms cannot be negative'] },
    thighs: { type: Number, min: [0, 'Thighs cannot be negative'] },
  },
  { _id: false }
);

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    weight: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0, 'Weight cannot be negative'],
    },
    bodyMeasurements: {
      type: measurementSchema,
      default: () => ({}),
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Progress', progressSchema);
