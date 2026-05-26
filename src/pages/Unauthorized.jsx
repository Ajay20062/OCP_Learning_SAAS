import React from 'react'
import { Link } from 'react-router-dom'

export default function Unauthorized() {
  return (
    <div className="auth-shell">
      <div className="form-panel">
        <h2>Unauthorized</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
          You do not have permission to access that page. Sign in with an account that has access or contact support.
        </p>
        <Link to="/login" className="button button-primary">
          Go to login
        </Link>
      </div>
    </div>
  )
}
