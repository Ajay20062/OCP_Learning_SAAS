import React, { useEffect, useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { createCheckoutSession, fetchPlans, fetchSubscription } from '../services/api'
import PlanCard from '../components/PlanCard'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)

export default function Billing() {
  const [plans, setPlans] = useState([])
  const [subscription, setSubscription] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState('pro')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchPlans(), fetchSubscription()])
      .then(([plansData, current]) => {
        setPlans(plansData)
        setSubscription(current)
        setSelectedPlan(current.plan || 'pro')
      })
      .catch((err) => setMessage(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleCheckout(planId) {
    setMessage('Starting payment flow...')
    try {
      const session = await createCheckoutSession(planId)
      const stripe = await stripePromise
      if (!stripe) {
        throw new Error('Stripe public key is not configured')
      }
      await stripe.redirectToCheckout({ sessionId: session.sessionId })
    } catch (err) {
      setMessage(err.message)
    }
  }

  async function handlePortal() {
    setMessage('Opening billing portal...')
    try {
      const resp = await openBillingPortal()
      if (resp?.url) {
        window.location.href = resp.url
      } else {
        setMessage('Unable to open billing portal')
      }
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>Billing & subscriptions</h2>
        <p style={{ color: 'var(--muted)' }}>
          Manage your SaaS subscription, upgrade to Pro, and access the billing portal.
        </p>
        {subscription && (
          <div style={{ marginTop: 16 }}>
            <span className="badge">Current plan: {subscription.plan}</span>
            <span className="badge" style={{ marginLeft: 12 }}>
              Status: {subscription.active ? 'Active' : 'Free'}
            </span>
          </div>
        )}
      </div>

      {message && <div className="alert">{message}</div>}

      {loading ? (
        <div className="card">Loading billing details...</div>
      ) : (
        <div className="card-grid">
          {subscription?.active && (
            <div style={{ width: '100%' }}>
              <button className="btn" onClick={handlePortal}>Open billing portal</button>
            </div>
          )}
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} selected={selectedPlan === plan.id} onSelect={handleCheckout} />
          ))}
        </div>
      )}
    </div>
  )
}
