import React, { useState } from 'react'
import { ingestText, queryAI } from '../services/api'

export default function AILearning() {
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleIngest(event) {
    event.preventDefault()
    setStatus('Ingesting text...')
    try {
      await ingestText(text, { source: 'user-frontend', createdAt: new Date().toISOString() })
      setStatus('Text ingested successfully.')
      setText('')
    } catch (error) {
      setStatus(error.message)
    }
  }

  async function handleQuery(event) {
    event.preventDefault()
    setStatus('Querying AI learning engine...')
    setLoading(true)
    try {
      const response = await queryAI(query, 5)
      setResults(response)
      setStatus(`Found ${response.length} similar items.`)
    } catch (error) {
      setStatus(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>AI Learning Engine</h2>
        <p style={{ color: 'var(--muted)' }}>
          Ingest study content, build a vector knowledge base, and query it to retrieve the most relevant results.
        </p>
      </div>

      <div className="card card-grid" style={{ marginBottom: 20 }}>
        <section className="note-card">
          <h3>Ingest text</h3>
          <form onSubmit={handleIngest} style={{ display: 'grid', gap: 14 }}>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Paste study notes, module text, or reference material."
              className="input textarea"
              rows={6}
              required
            />
            <button type="submit" className="button button-primary">
              Ingest content
            </button>
          </form>
        </section>

        <section className="note-card">
          <h3>Query knowledge base</h3>
          <form onSubmit={handleQuery} style={{ display: 'grid', gap: 14 }}>
            <textarea
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ask the AI learning engine a study question or request related content."
              className="input textarea"
              rows={6}
              required
            />
            <button type="submit" className="button button-secondary" disabled={loading}>
              {loading ? 'Searching...' : 'Search AI knowledge'}
            </button>
          </form>
        </section>
      </div>

      {status && <div className="alert">{status}</div>}

      {results.length > 0 && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Search results</h3>
          <div style={{ display: 'grid', gap: 14, marginTop: 16 }}>
            {results.map((item, index) => (
              <article key={index} className="card" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <p style={{ marginBottom: 10, color: 'var(--muted)' }}>Score: {item.score.toFixed(3)}</p>
                <p>{item.doc.text}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
