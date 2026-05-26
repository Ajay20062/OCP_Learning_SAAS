import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setMessage('')
    setLoading(true)

    try {
      const data = await forgotPassword(email)
      setMessage(data.message || 'If that email exists, we sent a password reset link.')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="form-panel">
        <h2>Reset your password</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
          Enter the email address for your account and we&apos;ll send a reset link.
        </p>
        {error && <div className="alert">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-control">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              required
            />
          </div>
          <button type="submit" className="button button-primary" disabled={loading}>
            {loading ? 'Sending reset link...' : 'Send reset link'}
          </button>
        </form>
        <p style={{ marginTop: 22, color: 'var(--muted)' }}>
          Remembered your password? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
