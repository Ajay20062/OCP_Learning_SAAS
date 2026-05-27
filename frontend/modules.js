const { api, requireAuth, wireLogout } = window.appCommon

requireAuth()
wireLogout()

function renderModules(modules) {
  const list = document.getElementById('module-list')
  list.innerHTML = ''
  modules.forEach((module) => {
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
        await api(`/api/modules/${Number(input.dataset.id)}/progress`, {
          method: 'POST',
          body: JSON.stringify({ progress: Number(input.value) }),
        })
      } catch (error) {
        alert(error.message)
      }
    })
  })
}

async function init() {
  try {
    const modules = await api('/api/modules')
    renderModules(modules)
  } catch (error) {
    alert(error.message)
  }
}

init()
