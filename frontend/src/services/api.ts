import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const tokens = localStorage.getItem('tokens');
  if (tokens) {
    const { access } = JSON.parse(tokens);
    if (access) {
      config.headers.Authorization = `Bearer ${access}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const tokens = localStorage.getItem('tokens');
      if (tokens) {
        const { refresh } = JSON.parse(tokens);
        if (refresh && !error.config._retry) {
          error.config._retry = true;
          try {
            const res = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, { refresh });
            const newTokens = { access: res.data.access, refresh };
            localStorage.setItem('tokens', JSON.stringify(newTokens));
            error.config.headers.Authorization = `Bearer ${res.data.access}`;
            return api(error.config);
          } catch {
            localStorage.removeItem('tokens');
            localStorage.removeItem('user');
            window.location.href = '/connexion';
          }
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login/', { username, password }),
  register: (data: Record<string, any>) =>
    api.post('/auth/register/', data),
  getProfile: () =>
    api.get('/auth/profile/'),
  updateProfile: (data: Record<string, any>) =>
    api.put('/auth/profile/', data),
  updateProfileFormData: (data: FormData) =>
    api.put('/auth/profile/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const jobsAPI = {
  getAll: (params?: Record<string, string>) =>
    api.get('/jobs/', { params }),
  getOne: (id: number | string) =>
    api.get(`/jobs/${id}/`),
  getCompanyJobs: () =>
    api.get('/jobs/company/'),
  create: (data: Record<string, any>) =>
    api.post('/jobs/company/', data),
  update: (id: number | string, data: Record<string, any>) =>
    api.put(`/jobs/company/${id}/`, data),
  delete: (id: number | string) =>
    api.delete(`/jobs/company/${id}/`),
};

export const applicationsAPI = {
  getMine: () =>
    api.get('/applications/candidat/'),
  getMyOne: (id: number | string) =>
    api.get(`/applications/candidat/${id}/`),
  create: (data: FormData) =>
    api.post('/applications/candidat/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getReceived: (params?: Record<string, string>) =>
    api.get('/applications/company/', { params }),
  getReceivedOne: (id: number | string) =>
    api.get(`/applications/company/${id}/`),
  updateStatus: (id: number | string, status: string, notes?: string) =>
    api.put(`/applications/company/${id}/`, { status, notes_entreprise: notes }),
  downloadCV: (id: number | string) =>
    api.get(`/applications/${id}/cv/`, { responseType: 'blob' }),
  getAll: (params?: Record<string, string>) =>
    api.get('/applications/admin/', { params }),
};

export const companiesAPI = {
  getAll: () =>
    api.get('/companies/'),
  getOne: (id: number | string) =>
    api.get(`/companies/${id}/`),
  getProfile: () =>
    api.get('/companies/profile/'),
  updateProfile: (data: Record<string, any>) =>
    api.put('/companies/profile/', data),
  updateProfileFormData: (data: FormData) =>
    api.put('/companies/profile/', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAdminList: () =>
    api.get('/companies/admin/'),
};

export const adminAPI = {
  getUsers: (params?: Record<string, string>) =>
    api.get('/auth/users/', { params }),
  getUser: (id: number | string) =>
    api.get(`/auth/users/${id}/`),
  suspendUser: (id: number) =>
    api.post(`/auth/users/${id}/suspend/`),
  getStats: () =>
    api.get('/auth/stats/'),
  getCompanies: () =>
    api.get('/companies/admin/'),
  getJobs: (params?: Record<string, string>) =>
    api.get('/jobs/', { params }),
  getApplications: (params?: Record<string, string>) =>
    api.get('/applications/admin/', { params }),
};

export default api;
