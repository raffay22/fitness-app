import axios from 'axios';

const TOKEN_KEY = 'fittrack_token';
const DEMO_KEY = 'fittrack_demo';

export const storageKeys = {
  token: TOKEN_KEY,
  demo: DEMO_KEY,
  user: 'fittrack_user',
  workouts: 'fittrack_demo_workouts',
  nutrition: 'fittrack_demo_nutrition',
  progress: 'fittrack_demo_progress',
};

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);

export const setStoredToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const isDemoMode = () => localStorage.getItem(DEMO_KEY) === 'true';

export const setDemoMode = (enabled) => {
  if (enabled) {
    localStorage.setItem(DEMO_KEY, 'true');
  } else {
    localStorage.removeItem(DEMO_KEY);
  }
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token && !isDemoMode()) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isDemoMode()) {
      setStoredToken(null);
      localStorage.removeItem(storageKeys.user);
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
