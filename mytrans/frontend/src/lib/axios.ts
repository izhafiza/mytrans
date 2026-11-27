import axios from 'axios'

/**
 * Instance Axios yang dikonfigurasi untuk panggil Laravel API.
 * Base URL: http://localhost:8000/api
 * Token Bearer diambil dari localStorage secara automatik.
 */
const axiosInstance = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true, // Penting untuk Sanctum SPA cookie
})

// Request interceptor — tambah token dari localStorage ke header
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tempahan_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401 (sesi tamat/tidak disahkan)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Buang token & redirect ke log masuk
      localStorage.removeItem('tempahan_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default axiosInstance
