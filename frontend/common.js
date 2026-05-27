const TOKEN_KEY = 'token'
const API_BASE_STORAGE_KEY = 'apiBaseUrl'
const FRONTEND_BASE_PATH = '/frontend'

function normalizeUrl(base, path) {
  if (/^https?:\/\//i.test(path)) return path
  const cleanBase = (base || '').replace(/\/+$/, '')
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${cleanBase}${cleanPath}`
}

function getApiBaseUrl() {
  const configuredGlobal = typeof window.__API_BASE_URL__ === 'string' ? window.__API_BASE_URL__ : ''
  const stored = localStorage.getItem(API_BASE_STORAGE_KEY) || ''
  return (configuredGlobal || stored || '').trim()
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function api(path, options = {}) {
  const token = getToken()
  const requestUrl = normalizeUrl(getApiBaseUrl(), path)
  const res = await fetch(requestUrl, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message || 'Request failed')
  }
  return res.json()
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = `${FRONTEND_BASE_PATH}/login.html`
  }
}

function wireLogout() {
  const btn = document.getElementById('logout-btn')
  if (!btn) return
  btn.addEventListener('click', () => {
    clearToken()
    window.location.href = `${FRONTEND_BASE_PATH}/login.html`
  })
}

window.appCommon = { getToken, setToken, clearToken, api, requireAuth, wireLogout }
