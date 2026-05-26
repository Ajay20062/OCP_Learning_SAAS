import React, { useEffect, useState } from 'react'
import Header from '../components/Header'
import { fetchSubscription, openBillingPortal } from '../services/api'

export default function Settings() {
  const [subscription, setSubscription] = useState(null)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    fetchSubscription()
      .then(setSubscription)
      .catch((err) => setMessage(err.message))
  }, [])

  const handleBillingPortal = async () => {
    try {
      const data = await openBillingPortal()
      window.location.href = data.url
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div className="dashboard-body">
      <Header />
      <div className="card">
        <h2>Account settings</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: 10 }}>
          Manage your premium plan, payment portal, and user profile in one place.
        </p>
        {subscription && (
          <div style={{ marginTop: 20 }}>
            <p>
              Current plan: <strong>{subscription.plan}</strong>
            </p>
            <p>
              Status: <strong>{subscription.active ? 'Active' : 'Free'}</strong>
            </p>
            {subscription.currentPeriodEnd && (
              <p>
                Renewal date: <strong>{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</strong>
              </p>
            )}
          </div>
        )}
        <button className="button button-primary" type="button" onClick={handleBillingPortal} style={{ marginTop: 18 }}>
          Open billing portal
        </button>
        {message && <div className="alert" style={{ marginTop: 16 }}>{message}</div>}
      </div>
    </div>
  )
}
