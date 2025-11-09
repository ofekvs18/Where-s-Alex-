import axios, { AxiosInstance } from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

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

export default api;

export const authAPI = {
  register: (username: string, email: string, password: string) =>
    api.post('/auth/register', { username, email, password }),

  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  getMe: () => api.get('/auth/me'),
};

export const groupAPI = {
  createGroup: (name: string, description?: string) =>
    api.post('/groups', { name, description }),

  getMyGroups: () => api.get('/groups'),

  getGroupById: (groupId: string) => api.get(`/groups/${groupId}`),

  addMember: (groupId: string, userId: string) =>
    api.post(`/groups/${groupId}/members`, { userId }),

  removeMember: (groupId: string, userId: string) =>
    api.delete(`/groups/${groupId}/members/${userId}`),

  deleteGroup: (groupId: string) => api.delete(`/groups/${groupId}`),
};

export const locationAPI = {
  updateLocation: (latitude: number, longitude: number) =>
    api.post('/location/update', { latitude, longitude }),

  updateRadius: (radiusMeters: number) =>
    api.post('/location/radius', { radiusMeters }),

  getGroupLocations: (groupId: string) =>
    api.get(`/location/group/${groupId}`),

  getUserLocation: (userId: string) =>
    api.get(`/location/user/${userId}`),
};
