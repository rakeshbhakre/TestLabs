import axios from 'axios'

// Determine base URL
// In development: use empty string to leverage Vite proxy (which rewrites /api/* to backend)
// In production: use VITE_API_URL or default to http://localhost:5000
const getBaseURL = () => {
  // If VITE_API_URL is explicitly set, use it
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL
  }
  // In development, use empty string to use Vite proxy
  // The proxy will handle /api/* requests and forward to backend
  if (import.meta.env.DEV) {
    return ''
  }
  // Production fallback
  return 'http://localhost:5000'
}

const baseURL = getBaseURL()
console.log('API Base URL:', baseURL || '(using Vite proxy)')

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Remove Content-Type header for FormData to let browser set it with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }
    // Log request for debugging
    console.log('API Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`,
    })
    return config
  },
  (error) => {
    console.error('API Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', {
      status: response.status,
      url: response.config.url,
      data: response.data,
    })
    return response
  },
  (error) => {
    // Log error for debugging
    console.error('API Error:', {
      message: error.message,
      url: error.config?.url,
      baseURL: error.config?.baseURL,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      request: error.request,
    })
    
    // Handle common errors
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.response.data?.error || 'An error occurred'
      return Promise.reject(new Error(message))
    } else if (error.request) {
      // Request made but no response
      console.error('No response received. Is the backend server running?')
      return Promise.reject(new Error('Network error. Please check your connection and ensure the backend server is running.'))
    } else {
      // Something else happened
      return Promise.reject(error)
    }
  }
)

export default api

