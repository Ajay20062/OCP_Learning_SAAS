import express from 'express'
import Stripe from 'stripe'
import { protect } from '../middleware/auth.js'
import User from '../models/User.js'

const router = express.Router()
router.use(protect)

const stripeKey = process.env.STRIPE_SECRET_KEY
const stripe = stripeKey ? new Stripe(stripeKey) : null

const plans = {
  starter: {
    id: 'starter',
    label: 'Starter',
    price: '$9',
    interval: 'month',
    description: 'Core learning experience with progress tracking and analytics.',
    priceId: process.env.STRIPE_PRICE_STARTER || ''
  },
  pro: {
    id: 'pro',
    label: 'Pro',
    price: '$29',
    interval: 'month',
    description: 'AI notes, certificates, billing portal, and team-ready analytics.',
    priceId: process.env.STRIPE_PRICE_PRO || ''
  }
}

router.get('/plans', (req, res) => {
  res.json(Object.values(plans))
})

router.get('/subscription', async (req, res) => {
  const subscription = req.user.subscription || {
    status: 'free',
    plan: 'starter',
    active: false,
    currentPeriodEnd: null,
  }
  res.json(subscription)
})

router.post('/checkout', async (req, res) => {
  if (!stripe) {
    return res.status(500).json({ message: 'Stripe is not configured on the server' })
  }

  const { plan = 'pro' } = req.body
  const selected = plans[plan]
  if (!selected || !selected.priceId) {
    return res.status(400).json({ message: 'Invalid pricing plan or Stripe price ID is missing' })
  }

  let customerId = req.user.stripeCustomerId
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: req.user.email,
      name: req.user.name,
    })
    customerId = customer.id
    req.user.stripeCustomerId = customerId
    await req.user.save()
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'subscription',
    customer: customerId,
    line_items: [{ price: selected.priceId, quantity: 1 }],
    success_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/billing?session=success`,
    cancel_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/billing?session=cancel`,
    metadata: { plan: selected.id },
  })

  res.json({ sessionId: session.id, url: session.url })
})

router.post('/portal', async (req, res) => {
  if (!stripe) {
    return res.status(500).json({ message: 'Stripe is not configured on the server' })
  }

  if (!req.user.stripeCustomerId) {
    return res.status(400).json({ message: 'No Stripe customer attached to user' })
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: req.user.stripeCustomerId,
    return_url: process.env.CLIENT_URL || 'http://localhost:5173',
  })

  res.json({ url: session.url })
})

export default router
