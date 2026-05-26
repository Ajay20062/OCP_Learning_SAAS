import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()
  const subscription = user?.subscription

  return (
    <header className="app-header">
      <div>
        <h1>OCP SaaS</h1>
        <p>All-in-one learning workspace</p>
        {subscription && (
          <small style={{ color: 'var(--muted)' }}>
            {subscription.active ? `Premium ${subscription.plan}` : 'Free tier'}
          </small>
        )}
      </div>
      <div className="header-actions">
        <span className="header-welcome">Welcome, {user?.name || 'student'}</span>
        <Link to="/settings" className="button button-secondary">
          Settings
        </Link>
        <button type="button" className="button button-ghost" onClick={logout}>
          Sign out
        </button>
      </div>
    </header>
  )
}
