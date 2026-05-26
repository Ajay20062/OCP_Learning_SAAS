import React from 'react'

export default function MetricCard({ title, value, note }) {
  return (
    <div className="card">
      <p className="card-title">{title}</p>
      <p className="card-value">{value}</p>
      {note && <p style={{ marginTop: 12, color: '#94a3b8' }}>{note}</p>}
    </div>
  )
}
