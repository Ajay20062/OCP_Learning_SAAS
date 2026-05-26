const API_BASE = import.meta.env.VITE_API_BASE || '/api'

function getAuthToken() {
  const saved = JSON.parse(localStorage.getItem('ocpAuth') || 'null')
  return saved?.token || null
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getAuthToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = payload.message || 'Server error'
    throw new Error(message)
  }
  return payload
}

export function authRequest(path, body, method = 'POST') {
  return request(path, { method, body })
}

export function fetchData(path) {
  return request(path, { method: 'GET' })
}
