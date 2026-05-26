import React, { useEffect, useState } from 'react'
import { generateNote, fetchNotes } from '../services/api'
import { modules } from '../data/modules'

export default function Notes() {
  const [notes, setNotes] = useState([])
  const [prompt, setPrompt] = useState('')
  const [moduleId, setModuleId] = useState(1)
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchNotes()
      .then((payload) => setNotes(payload))
      .catch((err) => setMessage(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleGenerate(event) {
    event.preventDefault()
    setMessage(null)
    setSaving(true)

    try {
      const note = await generateNote(moduleId, prompt)
      setNotes((prev) => [note, ...prev])
      setPrompt('')
      setMessage('AI notes generated successfully.')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>AI Notes Generator</h2>
        <p style={{ color: 'var(--muted)' }}>
          Create intelligent summaries, study notes, and module references instantly.
        </p>
      </div>

      <div className="card card-grid" style={{ marginBottom: 20 }}>
        <div className="note-card">
          <h3>Generate quick notes</h3>
          <form onSubmit={handleGenerate} style={{ display: 'grid', gap: 14 }}>
            <div className="form-control">
              <label htmlFor="module">Module</label>
              <select
                id="module"
                value={moduleId}
                onChange={(e) => setModuleId(Number(e.target.value))}
                className="input"
              >
                {modules.map((module) => (
                  <option key={module.id} value={module.id}>
                    {module.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-control">
              <label htmlFor="prompt">Focus prompt</label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="input textarea"
                rows={5}
                required
              />
            </div>
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? 'Generating note...' : 'Generate note'}
            </button>
            {message && <p style={{ color: 'var(--muted)', marginTop: 4 }}>{message}</p>}
          </form>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Recent notes</h2>
        {loading ? (
          <p>Loading notes...</p>
        ) : notes.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>No notes yet. Generate the first one above.</p>
        ) : (
          <div className="grid" style={{ marginTop: 18 }}>
            {notes.map((note) => (
              <article key={note._id} className="card">
                <h3 className="card-title">{note.title}</h3>
                <p style={{ color: 'var(--muted)', margin: '12px 0' }}>{note.content}</p>
                <div className="badge">Module {note.moduleId}</div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
