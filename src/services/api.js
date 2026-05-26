const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

function getToken() {
  return localStorage.getItem('ocp_token')
}

async function refreshAuth() {
  const response = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(body.message || 'Token refresh failed')
  }
  if (body.token) {
    localStorage.setItem('ocp_token', body.token)
  }
  return body
}

async function request(path, options = {}, retry = true) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && retry) {
      try {
        const refresh = await refreshAuth()
        if (refresh.token) {
          headers.Authorization = `Bearer ${refresh.token}`
          const retryResponse = await fetch(`${API_BASE}${path}`, {
            ...options,
            headers,
            credentials: 'include',
          })
          const retryBody = await retryResponse.json().catch(() => ({}))
          if (!retryResponse.ok) {
            throw new Error(retryBody.message || 'API request failed after refresh')
          }
          return retryBody
        }
      } catch (refreshError) {
        throw refreshError
      }
    }
    throw new Error(body.message || 'API request failed')
  }

  return body
}

export const login = (email, password) => request('/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password }),
})

export const register = (name, email, password) => request('/auth/register', {
  method: 'POST',
  body: JSON.stringify({ name, email, password }),
})

export const forgotPassword = (email) => request('/auth/forgot-password', {
  method: 'POST',
  body: JSON.stringify({ email }),
})

export const resetPassword = (token, password) => request('/auth/reset-password', {
  method: 'POST',
  body: JSON.stringify({ token, password }),
})

export const verifyEmail = (token) => request('/auth/verify-email', {
  method: 'POST',
  body: JSON.stringify({ token }),
})

export const fetchProfile = () => request('/auth/profile')

export const resendVerification = () => request('/auth/resend-verification', {
  method: 'POST',
})

export const logout = () => request('/auth/logout', {
  method: 'POST',
})

export const fetchModules = () => request('/modules')
export const fetchModule = (id) => request(`/modules/${id}`)
export const updateProgress = (id, progress) => request(`/modules/${id}/progress`, {
  method: 'POST',
  body: JSON.stringify({ progress }),
})
export const fetchAnalytics = () => request('/analytics')
export const fetchNotes = () => request('/notes')
export const generateNote = (moduleId, prompt) => request('/notes/generate', {
  method: 'POST',
  body: JSON.stringify({ moduleId, prompt }),
})
export const generateCertificate = (moduleId) => request('/certificates/generate', {
  method: 'POST',
  body: JSON.stringify({ moduleId }),
})
export const fetchSubscription = () => request('/billing/subscription')
export const fetchPlans = () => request('/billing/plans')
export const createCheckoutSession = (plan) => request('/billing/checkout', {
  method: 'POST',
  body: JSON.stringify({ plan }),
})
export const openBillingPortal = () => request('/billing/portal', {
  method: 'POST',
})
export const ingestText = (text, metadata) => request('/ai/ingest', {
  method: 'POST',
  body: JSON.stringify({ text, metadata }),
})
export const queryAI = (query, k = 5) => request('/ai/query', {
  method: 'POST',
  body: JSON.stringify({ query, k }),
})
export const fetchAdminUsers = () => request('/admin/users')
export const fetchAdminMetrics = () => request('/admin/metrics')
export const updateUserRole = (userId, role) => request(`/admin/user/${userId}/role`, {
  method: 'POST',
  body: JSON.stringify({ role }),
})
