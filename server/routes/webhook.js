import express from 'express'
import Stripe from 'stripe'
import User from '../models/User.js'

const router = express.Router()
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET

router.post('/', async (req, res) => {
  let event
  const signature = req.headers['stripe-signature']
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, endpointSecret)
  } catch (error) {
    return res.status(400).send(`Webhook error: ${error.message}`)
  }

  const type = event.type
  const data = event.data.object

  if (type === 'checkout.session.completed') {
    const customerId = data.customer
    const user = await User.findOne({ stripeCustomerId: customerId })
    if (user) {
      user.subscription = {
        status: 'active',
        plan: data.metadata?.plan || 'pro',
        active: true,
        currentPeriodEnd: null,
        stripeSubscriptionId: data.subscription || null,
      }
      await user.save()
    }
  }
  if (type === 'invoice.payment_succeeded' || type === 'customer.subscription.updated' || type === 'customer.subscription.created') {
    const customerId = data.customer || data.customer_id
    const user = await User.findOne({ stripeCustomerId: customerId })
    if (user) {
      // normalize fields: subscription object may be nested
      const status = data.status || data.subscription_status || 'active'
      const plan = data.items?.data?.[0]?.price?.nickname || data.metadata?.plan || user.subscription?.plan || 'pro'
      const currentPeriodEnd = data.current_period_end || data.current_period_end
      const subId = data.subscription || data.id || (data.lines && data.lines.data && data.lines.data[0] && data.lines.data[0].subscription) || user.subscription?.stripeSubscriptionId

      user.subscription = {
        status,
        plan,
        active: status === 'active',
        currentPeriodEnd: currentPeriodEnd ? new Date(currentPeriodEnd * 1000).toISOString() : user.subscription?.currentPeriodEnd,
        stripeSubscriptionId: subId || user.subscription?.stripeSubscriptionId,
      }
      await user.save()
    }
  }

  if (type === 'invoice.payment_failed' || type === 'customer.subscription.deleted' || type === 'customer.subscription.expired') {
    const customerId = data.customer || data.customer_id
    const user = await User.findOne({ stripeCustomerId: customerId })
    if (user) {
      user.subscription = {
        status: 'past_due',
        plan: user.subscription?.plan || 'starter',
        active: false,
        currentPeriodEnd: user.subscription?.currentPeriodEnd,
        stripeSubscriptionId: user.subscription?.stripeSubscriptionId,
      }
      await user.save()
    }
  }

  res.json({ received: true })
})

export default router
