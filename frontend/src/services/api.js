import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateMe: (data) => api.put('/auth/me', data),
  logout: () => api.post('/auth/logout'),
};

// Assessment APIs
export const assessmentAPI = {
  start: () => api.post('/assessments/start'),
  getCurrent: () => api.get('/assessments/current'),
  getHistory: (limit = 10) => api.get(`/assessments/history?limit=${limit}`),
  getById: (id) => api.get(`/assessments/${id}`),
  complete: (id) => api.post(`/assessments/${id}/complete`),
  
  // Questions
  getPhonologicalQuestions: (difficulty = 2) => api.get(`/assessments/questions/phonological?difficulty=${difficulty}`),
  getWordDecodingQuestions: (difficulty = 2) => api.get(`/assessments/questions/word-decoding?difficulty=${difficulty}`),
  getSpellingQuestions: (difficulty = 2) => api.get(`/assessments/questions/spelling?difficulty=${difficulty}`),
  getReadingPassage: (difficulty = 2) => api.get(`/assessments/reading/passage?difficulty=${difficulty}`),
  getPronunciationWords: (difficulty = 2) => api.get(`/assessments/pronunciation/words?difficulty=${difficulty}`),
  
  // Submit answers
  submitPhonological: (assessmentId, data) => api.post(`/assessments/${assessmentId}/submit/phonological`, data),
  submitWordDecoding: (assessmentId, data) => api.post(`/assessments/${assessmentId}/submit/word-decoding`, data),
  submitSpelling: (assessmentId, data) => api.post(`/assessments/${assessmentId}/submit/spelling`, data),
  
  // Upload audio
  uploadAudio: (assessmentId, formData) => api.post(`/assessments/${assessmentId}/upload/audio`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Dashboard APIs
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getChildren: () => api.get('/dashboard/children'),
  linkChild: (email) => api.post('/dashboard/children/link', { child_email: email }),
  getStudents: () => api.get('/dashboard/students'),
  linkStudent: (email) => api.post('/dashboard/students/link', { student_email: email }),
  getAllUsers: () => api.get('/dashboard/users'),
  getUserAssessments: (userId) => api.get(`/dashboard/user/${userId}/assessments`),
};

// Learning APIs
export const learningAPI = {
  getActivities: (type, difficulty) => {
    let url = '/learning/activities';
    const params = [];
    if (type) params.push(`activity_type=${type}`);
    if (difficulty) params.push(`difficulty=${difficulty}`);
    if (params.length) url += '?' + params.join('&');
    return api.get(url);
  },
  getActivity: (id) => api.get(`/learning/activities/${id}`),
  getRecommendations: () => api.get('/learning/recommendations'),
  completeActivity: (id, score) => api.post(`/learning/activities/${id}/complete?score=${score}`),
  getProgress: () => api.get('/learning/progress'),
};

// Support APIs
export const supportAPI = {
  getFAQ: () => api.get('/support/faq'),
  getInfo: () => api.get('/support/info'),
  getInfoSection: (section) => api.get(`/support/info/${section}`),
  submitContact: (data) => api.post('/support/contact', data),
  getTickets: () => api.get('/support/tickets'),
};

export default api;
