import axios from 'axios'
import { useAuthStore } from '../store/authStore'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor - add token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor - handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().clearAuth()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  loginCompany:    (data: any) => api.post('/auth/login', data),
  loginStudent:    (data: any) => api.post('/auth/login', data),
  registerCompany: (data: any) => api.post('/auth/register/company', data),
  registerStudent: (data: any) => api.post('/auth/register/student', data),
  getMe:           (token?: string) => 
    api.get('/auth/me', token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
}

// ─── Internships ─────────────────────────────────────────────────────────────
export const internshipsAPI = {
  list:   (params?: any) => api.get('/internships', { params }),
  get:    (id: number)   => api.get(`/internships/${id}`),
  my:     ()             => api.get('/internships/my'),
  create: (data: any)    => api.post('/internships', data),
  update: (id: number, data: any) => api.put(`/internships/${id}`, data),
  delete: (id: number)   => api.delete(`/internships/${id}`),
}

// ─── Applications ────────────────────────────────────────────────────────────
export const applicationsAPI = {
  apply:          (data: any)     => api.post('/applications', data),
  myApplications: ()              => api.get('/applications/my'),
  forInternship:  (id: number)    => api.get(`/applications/company/${id}`),
  allCompany:     ()              => api.get('/applications/company/all/applications'),
  updateStatus:   (id: number, data: any) => api.put(`/applications/${id}/status`, data),
  withdraw:       (id: number)    => api.delete(`/applications/${id}`),
}

// ─── Interviews ──────────────────────────────────────────────────────────────
export const interviewsAPI = {
  schedule:       (data: any)     => api.post('/interviews/schedule', data),
  companyList:    ()              => api.get('/interviews/company'),
  studentList:    ()              => api.get('/interviews/student'),
  update:         (id: number, data: any) => api.put(`/interviews/${id}`, data),
}

// ─── Company ─────────────────────────────────────────────────────────────────
export const companyAPI = {
  getMe:     ()          => api.get('/companies/me'),
  updateMe:  (data: any) => api.put('/companies/me', data),
  get:       (id: number) => api.get(`/companies/${id}`),
  stats:     ()          => api.get('/companies/dashboard/stats'),
}

// ─── Student ─────────────────────────────────────────────────────────────────
export const studentAPI = {
  getMe:    ()          => api.get('/students/me'),
  updateMe: (data: any) => api.put('/students/me', data),
  stats:    ()          => api.get('/students/dashboard/stats'),
}

// ─── Utilities ───────────────────────────────────────────────────────────────
export const utilsAPI = {
  uploadFile: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/utils/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  }
}

// ─── Admin ───────────────────────────────────────────────────────────────────
export const adminAPI = {
  stats: () => api.get('/admin/stats'),
}
