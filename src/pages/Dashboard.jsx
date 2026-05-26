import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchModules } from '../services/api'

export default function Dashboard() {
  const [modules, setModules] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchModules()
      .then((data) => {
        setModules(data)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const totalModules = modules.length
  const averageProgress = totalModules
    ? Math.round(modules.reduce((sum, item) => sum + item.progress, 0) / totalModules)
    : 0
  const completeCount = modules.filter((module) => module.progress >= 100).length

  return (
    <div>
      <div className="primary-banner card">
        <div className="hero-card">
          <h2>Everything you need to learn, measure and certify.</h2>
          <p>Track Java progress, generate AI-powered notes, and unlock certificates as you advance.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/analytics" className="button button-primary">
              View analytics
            </Link>
            <Link to="/notes" className="button button-secondary">
              Open AI notes
            </Link>
          </div>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}
      {loading ? (
        <div className="card">
          <p>Loading performance metrics...</p>
        </div>
      ) : (
        <div className="card-grid" style={{ marginBottom: 20 }}>
          <div className="card metric-card">
            <span className="metric-title">Modules enrolled</span>
            <span className="metric-value">{totalModules}</span>
          </div>
          <div className="card metric-card">
            <span className="metric-title">Average progress</span>
            <span className="metric-value">{averageProgress}%</span>
          </div>
          <div className="card metric-card">
            <span className="metric-title">Completed modules</span>
            <span className="metric-value">{completeCount}</span>
          </div>
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0 }}>Active learning modules</h2>
            <p style={{ color: 'var(--muted)', marginTop: 8 }}>Continue where you left off and unlock certifications by completing progress goals.</p>
          </div>
        </div>

        <div style={{ marginTop: 24, display: 'grid', gap: 18 }}>
          {modules.map((module) => (
            <article key={module.id} className="module-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0 }}>{module.title}</h3>
                  <p style={{ color: 'var(--muted)', marginTop: 6 }}>{module.description}</p>
                </div>
                <span className={module.progress >= 100 ? 'badge badge-success' : 'badge'}>
                  {module.progress}% complete
                </span>
              </div>
              <div className="progress-bar">
                <span className="progress-fill" style={{ width: `${module.progress}%` }} />
              </div>
              <Link to={`/module/${module.id}`} className="button button-secondary" style={{ width: 'fit-content' }}>
                Continue module
              </Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
