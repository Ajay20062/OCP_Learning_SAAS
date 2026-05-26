import dotenv from 'dotenv'
import Stripe from 'stripe'

dotenv.config()

const stripeSecret = process.env.STRIPE_SECRET_KEY
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
const webhookUrl = process.env.WEBHOOK_URL || 'http://localhost:5000/webhook'
const eventType = process.argv[2] || 'customer.subscription.created'
const customerId = process.argv[3] || 'test_customer_123'

if (!stripeSecret || !webhookSecret) {
  console.error('Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET in environment.')
  process.exit(1)
}

const stripe = new Stripe(stripeSecret, { apiVersion: '2024-10-15' })

const baseEvent = {
  id: 'evt_test_webhook',
  object: 'event',
  type: eventType,
  api_version: '2024-10-15',
  created: Math.floor(Date.now() / 1000),
  data: {
    object: {
      id: 'sub_test_123',
      object: 'subscription',
      customer: customerId,
      status: 'active',
      current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
      metadata: { plan: 'pro' },
      items: {
        object: 'list',
        data: [
          {
            id: 'si_test_123',
            object: 'subscription_item',
            price: {
              id: 'price_test_pro',
              nickname: 'Pro',
            },
          },
        ],
      },
    },
  },
}

const payload = JSON.stringify(baseEvent)
const header = stripe.webhooks.generateTestHeaderString({
  secret: webhookSecret,
  payload,
  timestamp: Math.floor(Date.now() / 1000),
})

console.log(`Sending ${eventType} to ${webhookUrl}`)

const response = await fetch(webhookUrl, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Stripe-Signature': header,
  },
  body: payload,
})

const responseBody = await response.text()
console.log('Response status:', response.status)
console.log('Response body:', responseBody)
