import axios from 'axios'
import { useAuthStore } from '../stores/auth'
import router from '../router'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore()
      authStore.logout()
      router.push('/login')
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  getUsers: () => api.get('/auth/users'),
  updatePassword: (data) => api.put('/auth/password', data),
  updateAvatar: (data) => api.put('/auth/avatar', data)
}

// Documents API
export const documentsApi = {
  getAll: (params) => api.get('/documents', { params }),
  getOne: (id) => api.get(`/documents/${id}`),
  create: (data) => api.post('/documents', data),
  update: (id, data) => api.put(`/documents/${id}`, data),
  delete: (id) => api.delete(`/documents/${id}`),
  getCategories: () => api.get('/documents/meta/categories'),
  getCategoryStats: () => api.get('/documents/meta/categories/stats')
}

// Files API
export const filesApi = {
  getAll: (params) => api.get('/files', { params }),
  getOne: (id) => api.get(`/files/${id}`),
  upload: (formData) => api.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  download: (id) => api.get(`/files/${id}/download`, { responseType: 'blob' }),
  delete: (id) => api.delete(`/files/${id}`),
  getFolders: () => api.get('/files/folders/list'),
  createFolder: (data) => api.post('/files/folders', data),
  getCategories: () => api.get('/files/categories'),
  getCategoryStats: () => api.get('/files/categories/stats')
}

// Search API
export const searchApi = {
  search: (q) => api.get('/search', { params: { q } })
}

export default api
