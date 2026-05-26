import express from 'express'
import { protect } from '../middleware/auth.js'
import { adminOnly } from '../middleware/admin.js'
import User from '../models/User.js'
import Progress from '../models/Progress.js'

const router = express.Router()
router.use(protect)
router.use(adminOnly)

router.get('/users', async (req, res) => {
  const users = await User.find().select('name email role createdAt subscription stripeCustomerId').lean()
  res.json(users)
})

router.get('/metrics', async (req, res) => {
  const [userCount, progressRecords] = await Promise.all([
    User.countDocuments(),
    Progress.find().lean(),
  ])

  const activeSubscriptions = await User.countDocuments({ 'subscription.active': true })
  const totalProgress = progressRecords.reduce((sum, record) => sum + record.progress, 0)
  const averageProgress = progressRecords.length ? Number((totalProgress / progressRecords.length).toFixed(1)) : 0

  res.json({
    totalUsers: userCount,
    activeSubscriptions,
    averageProgress,
    totalProgressRecords: progressRecords.length,
  })
})

router.post('/user/:id/role', async (req, res) => {
  const { role } = req.body
  if (!['student', 'instructor', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' })
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('name email role')
  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  res.json(user)
})

export default router
