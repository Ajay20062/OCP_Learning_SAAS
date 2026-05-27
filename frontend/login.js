const { api, setToken, getToken } = window.appCommon

function toast(message) {
  const el = document.getElementById('toast')
  el.textContent = message
  el.style.display = 'block'
  setTimeout(() => {
    el.style.display = 'none'
  }, 2000)
}

if (getToken()) {
  window.location.href = '/frontend/dashboard.html'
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
    setToken(result.token)
    window.location.href = '/frontend/dashboard.html'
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
