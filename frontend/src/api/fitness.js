import api, { isDemoMode } from './client';
import { demoApi } from './demoStore';

const unwrap = (promise) => promise.then((res) => res.data);

export const fitnessApi = {
  getWorkouts: () =>
    isDemoMode() ? demoApi.getWorkouts() : unwrap(api.get('/api/workouts')),

  createWorkout: (payload) =>
    isDemoMode()
      ? demoApi.createWorkout(payload)
      : unwrap(api.post('/api/workouts', payload)),

  updateWorkout: (id, payload) =>
    isDemoMode()
      ? demoApi.updateWorkout(id, payload)
      : unwrap(api.put(`/api/workouts/${id}`, payload)),

  deleteWorkout: (id) =>
    isDemoMode()
      ? demoApi.deleteWorkout(id)
      : unwrap(api.delete(`/api/workouts/${id}`)),

  getNutrition: (date) =>
    isDemoMode()
      ? demoApi.getNutrition(date)
      : unwrap(
          api.get('/api/nutrition', {
            params: date ? { date } : undefined,
          })
        ),

  createMeal: (payload) =>
    isDemoMode()
      ? demoApi.createMeal(payload)
      : unwrap(api.post('/api/nutrition', payload)),

  updateMeal: (id, payload) =>
    isDemoMode()
      ? demoApi.updateMeal(id, payload)
      : unwrap(api.put(`/api/nutrition/${id}`, payload)),

  deleteMeal: (id) =>
    isDemoMode()
      ? demoApi.deleteMeal(id)
      : unwrap(api.delete(`/api/nutrition/${id}`)),

  getProgress: () =>
    isDemoMode() ? demoApi.getProgress() : unwrap(api.get('/api/progress')),

  createProgress: (payload) =>
    isDemoMode()
      ? demoApi.createProgress(payload)
      : unwrap(api.post('/api/progress', payload)),

  updateProgress: (id, payload) =>
    isDemoMode()
      ? demoApi.updateProgress(id, payload)
      : unwrap(api.put(`/api/progress/${id}`, payload)),

  deleteProgress: (id) =>
    isDemoMode()
      ? demoApi.deleteProgress(id)
      : unwrap(api.delete(`/api/progress/${id}`)),
};

export const getErrorMessage = (error, fallback = 'Something went wrong') =>
  error?.response?.data?.message || error?.message || fallback;
