const { api, requireAuth, wireLogout } = window.appCommon

requireAuth()
wireLogout()

async function init() {
  try {
    const modules = await api('/api/modules')
    document.getElementById('total-modules').textContent = String(modules.length)
    const total = modules.reduce((sum, m) => sum + Number(m.progress), 0)
    const avg = modules.length ? Math.round(total / modules.length) : 0
    document.getElementById('avg-progress').textContent = `${avg}%`
  } catch (error) {
    alert(error.message)
  }
}

init()
