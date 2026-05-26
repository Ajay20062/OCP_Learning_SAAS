import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { resendVerification } from '../services/api'

export default function Profile() {
  const { user, logout } = useAuth()
  const [message, setMessage] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleResend() {
    setError(null)
    setMessage('')
    setLoading(true)
    try {
      const response = await resendVerification()
      setMessage(response.message || 'Verification email sent.')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-card">
      <header className="page-header">
        <div>
          <h1>Profile</h1>
          <p>Manage your account details and verification status.</p>
        </div>
      </header>

      <section className="profile-grid">
        <div className="profile-card">
          <h2>Account details</h2>
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
          <p><strong>Verified:</strong> {user?.verified ? 'Yes' : 'No'}</p>
          <p><strong>Subscription:</strong> {user?.subscription?.plan || 'starter'} / {user?.subscription?.status || 'free'}</p>
        </div>

        {!user?.verified && (
          <div className="profile-card">
            <h2>Email verification</h2>
            <p style={{ color: 'var(--muted)' }}>
              Your account is not verified yet. Click below to resend the verification email.
            </p>
            {message && <div className="alert success">{message}</div>}
            {error && <div className="alert">{error}</div>}
            <button className="button button-primary" onClick={handleResend} disabled={loading}>
              {loading ? 'Sending...' : 'Resend verification'}
            </button>
          </div>
        )}

        <div className="profile-card">
          <h2>Security</h2>
          <p>Sign out from this session when finished.</p>
          <button className="button button-secondary" onClick={logout}>
            Log out
          </button>
        </div>
      </section>
    </div>
  )
}
