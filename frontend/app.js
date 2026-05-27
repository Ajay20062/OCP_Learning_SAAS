const state = {
  token: localStorage.getItem('token') || '',
  modules: [],
  notes: [],
}

const views = {
  auth: document.getElementById('auth-view'),
  dashboard: document.getElementById('dashboard-view'),
  modules: document.getElementById('modules-view'),
  notes: document.getElementById('notes-view'),
}

const pageTitle = document.getElementById('page-title')
const navButtons = document.querySelectorAll('.nav-btn')

function toast(message) {
  const el = document.getElementById('toast')
  el.textContent = message
  el.style.display = 'block'
  setTimeout(() => {
    el.style.display = 'none'
  }, 2200)
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {}),
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message || 'Request failed')
  }
  return res.json()
}

function show(viewName) {
  Object.entries(views).forEach(([key, value]) => {
    if (key === 'auth') return
    value.classList.toggle('hidden', key !== viewName)
  })
  navButtons.forEach((b) => b.classList.toggle('active', b.dataset.view === viewName))
  pageTitle.textContent = viewName.charAt(0).toUpperCase() + viewName.slice(1)
}

function renderModules() {
  const list = document.getElementById('module-list')
  list.innerHTML = ''

  state.modules.forEach((module) => {
    const row = document.createElement('div')
    row.className = 'module-row'
    row.innerHTML = `
      <div>
        <strong>${module.title}</strong>
        <div>${module.description}</div>
      </div>
      <div class="progress-wrap">
        <input type="number" min="0" max="100" value="${module.progress}" data-id="${module.id}" />
        <span>%</span>
      </div>
    `
    list.appendChild(row)
  })

  list.querySelectorAll('input[data-id]').forEach((input) => {
    input.addEventListener('change', async () => {
      try {
        const moduleId = Number(input.dataset.id)
        await api(`/api/modules/${moduleId}/progress`, {
          method: 'POST',
          body: JSON.stringify({ progress: Number(input.value) }),
        })
        await loadModules()
      } catch (error) {
        toast(error.message)
      }
    })
  })
}

function renderNotes() {
  const list = document.getElementById('notes-list')
  list.innerHTML = ''
  state.notes.forEach((note) => {
    const row = document.createElement('article')
    row.className = 'note-row'
    row.innerHTML = `
      <div>
        <strong>${note.title}</strong>
        <div>Module ${note.moduleId}</div>
      </div>
      <div>${note.content}</div>
    `
    list.appendChild(row)
  })
}

function updateDashboard() {
  document.getElementById('total-modules').textContent = String(state.modules.length)
  const total = state.modules.reduce((sum, m) => sum + Number(m.progress), 0)
  const avg = state.modules.length ? Math.round(total / state.modules.length) : 0
  document.getElementById('avg-progress').textContent = `${avg}%`
}

async function loadModules() {
  state.modules = await api('/api/modules')
  renderModules()
  updateDashboard()
}

async function loadNotes() {
  state.notes = await api('/api/notes')
  renderNotes()
}

async function initAuthedUI() {
  views.auth.classList.add('hidden')
  views.dashboard.classList.remove('hidden')
  await Promise.all([loadModules(), loadNotes()])
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  try {
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value
    const result = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    state.token = result.token
    localStorage.setItem('token', state.token)
    await initAuthedUI()
    toast('Logged in')
  } catch (error) {
    toast(error.message)
  }
})

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  try {
    const fullName = document.getElementById('fullName').value
    const email = document.getElementById('regEmail').value
    const password = document.getElementById('regPassword').value
    await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    })
    toast('Account created. Please login.')
  } catch (error) {
    toast(error.message)
  }
})

document.getElementById('note-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  try {
    const moduleId = Number(document.getElementById('note-module-id').value)
    const title = document.getElementById('note-title').value
    const content = document.getElementById('note-content').value
    await api('/api/notes', {
      method: 'POST',
      body: JSON.stringify({ moduleId, title, content }),
    })
    await loadNotes()
    toast('Note created')
  } catch (error) {
    toast(error.message)
  }
})

document.getElementById('logout-btn').addEventListener('click', () => {
  state.token = ''
  localStorage.removeItem('token')
  views.auth.classList.remove('hidden')
  views.dashboard.classList.add('hidden')
  views.modules.classList.add('hidden')
  views.notes.classList.add('hidden')
  toast('Logged out')
})

navButtons.forEach((button) => {
  button.addEventListener('click', () => show(button.dataset.view))
})

if (state.token) {
  initAuthedUI().catch(() => {
    localStorage.removeItem('token')
    toast('Session expired. Login again.')
  })
} else {
  views.dashboard.classList.add('hidden')
  views.modules.classList.add('hidden')
  views.notes.classList.add('hidden')
}
