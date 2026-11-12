import { storageKeys } from './client';
import { toDateInputValue } from '../utils/dates';

export const DEMO_USER = {
  _id: 'demo-user',
  username: 'Demo Athlete',
  email: 'demo@fittrack.app',
  profilePicture: '',
  createdAt: new Date().toISOString(),
};

const read = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const makeId = () =>
  `demo_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

export const seedDemoData = () => {
  if (!localStorage.getItem(storageKeys.workouts)) {
    write(storageKeys.workouts, [
      {
        _id: makeId(),
        userId: DEMO_USER._id,
        title: 'Push Strength',
        category: 'Strength',
        exercises: [
          { name: 'Bench Press', sets: 4, reps: 8, weight: 135 },
          { name: 'Overhead Press', sets: 3, reps: 10, weight: 75 },
        ],
        date: daysAgo(1),
        notes: 'Felt strong on bench.',
        createdAt: daysAgo(1),
      },
      {
        _id: makeId(),
        userId: DEMO_USER._id,
        title: 'Zone 2 Cardio',
        category: 'Cardio',
        exercises: [{ name: 'Treadmill', sets: 1, reps: 30, weight: 0 }],
        date: daysAgo(3),
        notes: 'Easy pace.',
        createdAt: daysAgo(3),
      },
    ]);
  }

  if (!localStorage.getItem(storageKeys.nutrition)) {
    write(storageKeys.nutrition, [
      {
        _id: makeId(),
        userId: DEMO_USER._id,
        mealType: 'Breakfast',
        foodItems: [
          { name: 'Oats', quantity: '1 cup' },
          { name: 'Eggs', quantity: '2' },
        ],
        calories: 420,
        macros: { protein: 28, carbs: 48, fats: 12 },
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      },
      {
        _id: makeId(),
        userId: DEMO_USER._id,
        mealType: 'Lunch',
        foodItems: [{ name: 'Chicken bowl', quantity: '1 serving' }],
        calories: 610,
        macros: { protein: 45, carbs: 55, fats: 18 },
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  if (!localStorage.getItem(storageKeys.progress)) {
    write(storageKeys.progress, [
      {
        _id: makeId(),
        userId: DEMO_USER._id,
        weight: 184,
        bodyMeasurements: { chest: 41, waist: 33, hips: 38, arms: 14, thighs: 22 },
        date: daysAgo(21),
        createdAt: daysAgo(21),
      },
      {
        _id: makeId(),
        userId: DEMO_USER._id,
        weight: 182,
        bodyMeasurements: { chest: 41, waist: 32.5, hips: 38, arms: 14.2, thighs: 22 },
        date: daysAgo(14),
        createdAt: daysAgo(14),
      },
      {
        _id: makeId(),
        userId: DEMO_USER._id,
        weight: 181,
        bodyMeasurements: { chest: 41.5, waist: 32, hips: 37.5, arms: 14.5, thighs: 22.2 },
        date: daysAgo(7),
        createdAt: daysAgo(7),
      },
      {
        _id: makeId(),
        userId: DEMO_USER._id,
        weight: 180,
        bodyMeasurements: { chest: 42, waist: 32, hips: 37.5, arms: 14.5, thighs: 22.5 },
        date: daysAgo(1),
        createdAt: daysAgo(1),
      },
    ]);
  }
};

const sameUtcDay = (value, dayKey) => toDateInputValue(new Date(value)) === dayKey;

export const demoApi = {
  getWorkouts: async () =>
    read(storageKeys.workouts).sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    ),

  createWorkout: async (payload) => {
    const list = read(storageKeys.workouts);
    const item = {
      ...payload,
      _id: makeId(),
      userId: DEMO_USER._id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(item);
    write(storageKeys.workouts, list);
    return item;
  },

  updateWorkout: async (id, payload) => {
    const list = read(storageKeys.workouts);
    const index = list.findIndex((item) => item._id === id);
    if (index === -1) {
      const error = new Error('Workout not found');
      error.response = { status: 404, data: { message: error.message } };
      throw error;
    }
    list[index] = {
      ...list[index],
      ...payload,
      userId: DEMO_USER._id,
      updatedAt: new Date().toISOString(),
    };
    write(storageKeys.workouts, list);
    return list[index];
  },

  deleteWorkout: async (id) => {
    const list = read(storageKeys.workouts);
    write(
      storageKeys.workouts,
      list.filter((item) => item._id !== id)
    );
    return { message: 'Workout removed', id };
  },

  getNutrition: async (date) => {
    let list = read(storageKeys.nutrition);
    if (date) {
      list = list.filter((item) => sameUtcDay(item.date, date));
    }
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  createMeal: async (payload) => {
    const list = read(storageKeys.nutrition);
    const item = {
      ...payload,
      _id: makeId(),
      userId: DEMO_USER._id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(item);
    write(storageKeys.nutrition, list);
    return item;
  },

  updateMeal: async (id, payload) => {
    const list = read(storageKeys.nutrition);
    const index = list.findIndex((item) => item._id === id);
    if (index === -1) {
      const error = new Error('Meal not found');
      error.response = { status: 404, data: { message: error.message } };
      throw error;
    }
    list[index] = {
      ...list[index],
      ...payload,
      userId: DEMO_USER._id,
      updatedAt: new Date().toISOString(),
    };
    write(storageKeys.nutrition, list);
    return list[index];
  },

  deleteMeal: async (id) => {
    const list = read(storageKeys.nutrition);
    write(
      storageKeys.nutrition,
      list.filter((item) => item._id !== id)
    );
    return { message: 'Meal removed', id };
  },

  getProgress: async () =>
    read(storageKeys.progress).sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    ),

  createProgress: async (payload) => {
    const list = read(storageKeys.progress);
    const item = {
      ...payload,
      _id: makeId(),
      userId: DEMO_USER._id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.push(item);
    write(storageKeys.progress, list);
    return item;
  },

  updateProgress: async (id, payload) => {
    const list = read(storageKeys.progress);
    const index = list.findIndex((item) => item._id === id);
    if (index === -1) {
      const error = new Error('Progress entry not found');
      error.response = { status: 404, data: { message: error.message } };
      throw error;
    }
    list[index] = {
      ...list[index],
      ...payload,
      userId: DEMO_USER._id,
      updatedAt: new Date().toISOString(),
    };
    write(storageKeys.progress, list);
    return list[index];
  },

  deleteProgress: async (id) => {
    const list = read(storageKeys.progress);
    write(
      storageKeys.progress,
      list.filter((item) => item._id !== id)
    );
    return { message: 'Progress entry removed', id };
  },
};
