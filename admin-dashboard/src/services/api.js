import axios from 'axios'

const api = axios.create({
  baseURL: '/',
  headers: { 'Content-Type': 'application/json' },
})

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin-token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin-token')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export const adminApi = {
  login: (password) => api.post('/api/admin/login', { password }),

  getOverview: () => api.get('/api/admin/analytics/overview'),
  getRegions: () => api.get('/api/admin/analytics/regions'),
  getTrends: (days = 30) => api.get(`/api/admin/analytics/trends?days=${days}`),

  getDrivers: (params = {}) => api.get('/api/admin/drivers', { params }),
  getDriver: (id) => api.get(`/api/admin/drivers/${id}`),

  getAccidents: (params = {}) => api.get('/api/admin/accidents', { params }),
  getAccident: (id) => api.get(`/api/admin/accidents/${id}`),
}

export default api
