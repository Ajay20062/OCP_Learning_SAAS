const { api, requireAuth, wireLogout } = window.appCommon

requireAuth()
wireLogout()

function renderNotes(notes) {
  const list = document.getElementById('notes-list')
  list.innerHTML = ''
  notes.forEach((note) => {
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

async function loadNotes() {
  const notes = await api('/api/notes')
  renderNotes(notes)
}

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
  } catch (error) {
    alert(error.message)
  }
})

loadNotes().catch((error) => alert(error.message))
