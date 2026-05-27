const TOKEN_KEY = 'token'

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
  const res = await fetch(path, {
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
    window.location.href = '/login.html'
  }
}

function wireLogout() {
  const btn = document.getElementById('logout-btn')
  if (!btn) return
  btn.addEventListener('click', () => {
    clearToken()
    window.location.href = '/login.html'
  })
}

window.appCommon = { getToken, setToken, clearToken, api, requireAuth, wireLogout }
