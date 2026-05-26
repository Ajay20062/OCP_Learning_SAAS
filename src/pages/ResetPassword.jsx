import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { resetPassword } from '../services/api'

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setMessage('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await resetPassword(token, password)
      setMessage('Password reset successful. Redirecting to login...')
      setTimeout(() => navigate('/login'), 1800)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="form-panel">
        <h2>Set a new password</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
          Choose a new password for your account.
        </p>
        {error && <div className="alert">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-control">
            <label htmlFor="password">New password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              required
              minLength={8}
            />
          </div>
          <div className="form-control">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input"
              required
              minLength={8}
            />
          </div>
          <button type="submit" className="button button-primary" disabled={loading || !token}>
            {loading ? 'Resetting password...' : 'Reset password'}
          </button>
        </form>
        <p style={{ marginTop: 22, color: 'var(--muted)' }}>
          <Link to="/login">Return to login</Link>
        </p>
      </div>
    </div>
  )
}
