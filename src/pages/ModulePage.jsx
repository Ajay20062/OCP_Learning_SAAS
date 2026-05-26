import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchModule, updateProgress, generateCertificate } from '../services/api'

export default function ModulePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [module, setModule] = useState(null)
  const [progress, setProgressValue] = useState(0)
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchModule(id)
      .then((data) => {
        setModule(data)
        setProgressValue(data.progress)
      })
      .catch((err) => setMessage(err.message))
  }, [id])

  const handleProgress = async (value) => {
    const numeric = Number(value)
    setProgressValue(numeric)
    setSaving(true)
    setMessage(null)

    try {
      await updateProgress(id, numeric)
      setMessage('Progress saved successfully.')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCertificate = async () => {
    if (!module) return
    setSaving(true)
    setMessage(null)

    try {
      const certificate = await generateCertificate(module.id)
      navigate(`/certificate/${module.id}`, { state: { certificate } })
    } catch (err) {
      setMessage(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!module) {
    return <div className="card">Loading module details...</div>
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0 }}>{module.title}</h2>
            <p style={{ color: 'var(--muted)', marginTop: 10 }}>{module.description}</p>
          </div>
          <div className="status-pill">
            {module.progress >= 100 ? 'Completed' : `${module.progress}% complete`}
          </div>
        </div>
      </div>

      {message && <div className="alert">{message}</div>}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Progress control</h3>
        <input
          className="input"
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={(e) => handleProgress(e.target.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginTop: 14 }}>
          <span>Progress: {progress}%</span>
          <span>{saving ? 'Saving...' : 'Auto-save active'}</span>
        </div>
        <div className="progress-bar" style={{ marginTop: 18 }}>
          <span className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="card" style={{ marginTop: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0 }}>Module topics</h3>
          <div className="module-actions">
            <button
              type="button"
              className="button button-primary"
              onClick={handleCertificate}
              disabled={module.progress < 80 || saving}
            >
              {module.progress >= 80 ? 'Generate certificate' : 'Reach 80% to unlock'}
            </button>
            <Link to="/dashboard" className="button button-secondary">
              Back to dashboard
            </Link>
          </div>
        </div>
        <ul className="module-topics" style={{ marginTop: 18 }}>
          {module.topics.map((topic, index) => (
            <li key={index}>{topic}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
