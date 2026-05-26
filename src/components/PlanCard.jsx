import React from 'react'

export default function PlanCard({ plan, selected, onSelect }) {
  return (
    <div className="card" style={{ border: selected ? '1px solid var(--accent)' : undefined }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p className="card-title">{plan.label}</p>
          <p style={{ color: 'var(--muted)', marginTop: 10 }}>{plan.description}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p className="card-value">{plan.price}</p>
          <p style={{ margin: 0, color: 'var(--muted)' }}>per {plan.interval}</p>
        </div>
      </div>
      <button type="button" className="button button-secondary" style={{ marginTop: 20 }} onClick={() => onSelect(plan.id)}>
        Choose {plan.label}
      </button>
    </div>
  )
}
