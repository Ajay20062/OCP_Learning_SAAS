import React from 'react'

export default function AdminMetricsCard({ title, value, detail }) {
  return (
    <div className="card metric-card">
      <p className="metric-title">{title}</p>
      <p className="metric-value">{value}</p>
      {detail && <p style={{ marginTop: 8, color: 'var(--muted)', fontSize: '0.9rem' }}>{detail}</p>}
    </div>
  )
}
