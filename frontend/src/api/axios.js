import axios from 'axios'

// Determine base URL
// - Same-origin ('') is the recommended production setup: the Express server serves the
//   built frontend and the API from the same host, so no CORS or absolute URL is needed.
// - In development, an empty string also works via the Vite proxy (/api/* -> backend).
// - Set VITE_API_URL only when the API is hosted on a different origin.
const getBaseURL = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL
  }
  // Same origin for both dev (Vite proxy) and prod (Express static + /api)
  return ''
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

