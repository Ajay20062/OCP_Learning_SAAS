import React, { useEffect, useState } from 'react'
import { fetchAnalytics } from '../services/api'

export default function Analytics() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
      .then((payload) => setData(payload))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="card">Loading analytics...</div>
  }

  if (error) {
    return <div className="alert">{error}</div>
  }

  return (
    <div>
      <div className="card card-grid" style={{ marginBottom: 24 }}>
        <div className="metric-card">
          <span className="metric-title">Total modules</span>
          <span className="metric-value">{data.totalModules}</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Completed modules</span>
          <span className="metric-value">{data.completedModules}</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Average progress</span>
          <span className="metric-value">{data.averageProgress}%</span>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Module performance</h2>
        <div className="card-grid" style={{ marginTop: 18 }}>
          {data.completion.map((item) => (
            <div key={item.title} className="card">
              <p className="card-title">{item.title}</p>
              <p className="card-value">{item.progress}%</p>
              <p style={{ color: 'var(--muted)', marginTop: 12 }}>{item.topics} topics</p>
              <div className="progress-bar" style={{ marginTop: 14 }}>
                <span className="progress-fill" style={{ width: `${item.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
