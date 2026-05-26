import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { verifyEmail } from '../services/api'

export default function VerifyEmail() {
  const { token } = useParams()
  const [status, setStatus] = useState('pending')
  const [message, setMessage] = useState('Verifying your email...')

  useEffect(() => {
    async function runVerification() {
      try {
        await verifyEmail(token)
        setStatus('success')
        setMessage('Your email was verified successfully. You can now sign in.')
      } catch (err) {
        setStatus('error')
        setMessage(err.message || 'Email verification failed. Please try again.')
      }
    }

    if (token) {
      runVerification()
    } else {
      setStatus('error')
      setMessage('Missing verification token.')
    }
  }, [token])

  return (
    <div className="auth-shell">
      <div className="form-panel">
        <h2>Email verification</h2>
        <p style={{ color: status === 'success' ? 'var(--success)' : 'var(--muted)', marginBottom: 24 }}>
          {message}
        </p>
        {status === 'success' ? (
          <Link to="/login" className="button button-primary">
            Go to login
          </Link>
        ) : (
          <Link to="/login" className="button button-secondary">
            Return to login
          </Link>
        )}
      </div>
    </div>
  )
}
