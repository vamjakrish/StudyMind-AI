import axios from 'axios';

const api = axios.create({
  baseURL: 'https://studymind-ai-iwut.onrender.com/api',
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  updatePassword: (data) => api.put('/auth/password', data),
};

export const filesAPI = {
  upload: (formData, onProgress) => api.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => onProgress && onProgress(Math.round((e.loaded * 100) / e.total))
  }),
  getAll: () => api.get('/files'),
  getOne: (id) => api.get(`/files/${id}`),
  delete: (id) => api.delete(`/files/${id}`),
};

export const aiAPI = {
  generateNotes: (data) => api.post('/ai/generate-notes', data),
  generateFlashcards: (data) => api.post('/ai/generate-flashcards', data),
  generateQuiz: (data) => api.post('/ai/generate-quiz', data),
  chat: (data) => api.post('/ai/chat', data),
  generateCheatsheet: (data) => api.post('/ai/cheatsheet', data),
  predictTopics: (data) => api.post('/ai/predict-topics', data),
};

export const notesAPI = {
  getAll: (params) => api.get('/notes', { params }),
  create: (data) => api.post('/notes', data),
  getOne: (id) => api.get(`/notes/${id}`),
  update: (id, data) => api.put(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),
  toggleFavorite: (id) => api.patch(`/notes/${id}/favorite`),
};

export const flashcardsAPI = {
  getAll: (params) => api.get('/flashcards', { params }),
  create: (data) => api.post('/flashcards', data),
  review: (id, quality) => api.patch(`/flashcards/${id}/review`, { quality }),
  delete: (id) => api.delete(`/flashcards/${id}`),
  getDue: () => api.get('/flashcards/due'),
};

export const quizAPI = {
  getAll: () => api.get('/quiz'),
  getOne: (id) => api.get(`/quiz/${id}`),
  submit: (id, data) => api.post(`/quiz/${id}/submit`, data),
  delete: (id) => api.delete(`/quiz/${id}`),
};

export const analyticsAPI = {
  getDashboard: () =>
    api.get(`/analytics/dashboard?t=${Date.now()}`),

  track: (data) => api.post('/analytics/track', data),
};

export default api;
