import axios from 'axios'

const AUTH_TOKEN_KEY = 'auth_token'
const REFRESH_TOKEN_KEY = 'refresh_token'

type RetryableRequestConfig = {
  _retry?: boolean
  headers?: Record<string, string>
}

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

const getStoredToken = (key: string) =>
  typeof window !== 'undefined' ? localStorage.getItem(key) : null

const clearStoredTokens = () => {
  if (typeof window === 'undefined') return
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  window.dispatchEvent(new Event('vimex-auth-changed'))
}

const notifyAuthChanged = () => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event('vimex-auth-changed'))
}

let refreshPromise: Promise<string | null> | null = null

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = getStoredToken(REFRESH_TOKEN_KEY)
  if (!refreshToken) return null

  if (!refreshPromise) {
    refreshPromise = axios
      .post(
        `${apiClient.defaults.baseURL}/users/auth/token/refresh/`,
        { refresh: refreshToken },
        { headers: { 'Content-Type': 'application/json' } },
      )
      .then((response) => {
        const nextAccessToken = response.data?.access
        if (!nextAccessToken) {
          clearStoredTokens()
          return null
        }
        localStorage.setItem(AUTH_TOKEN_KEY, nextAccessToken)
        notifyAuthChanged()
        return nextAccessToken
      })
      .catch(() => {
        clearStoredTokens()
        return null
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

// Interceptor para agregar token si existe
apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken(AUTH_TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined
    const status = error?.response?.status

    if (!originalRequest || status !== 401 || originalRequest._retry) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    const nextAccessToken = await refreshAccessToken()
    if (!nextAccessToken) {
      return Promise.reject(error)
    }

    originalRequest.headers = {
      ...(originalRequest.headers ?? {}),
      Authorization: `Bearer ${nextAccessToken}`,
    }

    return apiClient(originalRequest)
  },
)

export default apiClient
