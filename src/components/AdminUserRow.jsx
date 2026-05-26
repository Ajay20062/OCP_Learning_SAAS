import React from 'react'

export default function AdminUserRow({ user, onRoleChange }) {
  const plan = user.subscription?.plan || 'starter'
  const status = user.subscription?.active ? 'Active' : 'Inactive'

  return (
    <div className="card" style={{ background: 'rgba(255,255,255,0.03)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 220 }}>
          <strong>{user.name}</strong>
          <p style={{ margin: '4px 0', color: 'var(--muted)' }}>{user.email}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            <span className="badge">Role: {user.role}</span>
            <span className={user.subscription?.active ? 'badge badge-success' : 'badge badge-warning'}>
              {status}
            </span>
            <span className="badge">Plan: {plan}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="button button-secondary" onClick={() => onRoleChange(user._id, 'student')}>
            Student
          </button>
          <button type="button" className="button button-secondary" onClick={() => onRoleChange(user._id, 'instructor')}>
            Instructor
          </button>
          <button type="button" className="button button-primary" onClick={() => onRoleChange(user._id, 'admin')}>
            Admin
          </button>
        </div>
      </div>
    </div>
  )
}
