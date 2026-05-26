import express from 'express'
import { protect } from '../middleware/auth.js'
import { modules } from '../data/modules.js'
import Progress from '../models/Progress.js'

const router = express.Router()
router.use(protect)

router.get('/', async (req, res) => {
  const progressRecords = await Progress.find({ user: req.user._id })
  const progressMap = progressRecords.reduce((acc, item) => {
    acc[item.moduleId] = item.progress
    return acc
  }, {})

  const results = modules.map(module => ({
    ...module,
    progress: progressMap[module.id] || 0
  }))
  res.json(results)
})

router.get('/:id', async (req, res) => {
  const moduleId = Number(req.params.id)
  const module = modules.find(m => m.id === moduleId)
  if (!module) {
    return res.status(404).json({ message: 'Module not found' })
  }

  const progressRecord = await Progress.findOne({ user: req.user._id, moduleId })
  res.json({
    ...module,
    progress: progressRecord ? progressRecord.progress : 0
  })
})

router.post('/:id/progress', async (req, res) => {
  const moduleId = Number(req.params.id)
  const { progress } = req.body
  const module = modules.find(m => m.id === moduleId)
  if (!module) {
    return res.status(404).json({ message: 'Module not found' })
  }

  const value = Number(progress)
  if (Number.isNaN(value) || value < 0 || value > 100) {
    return res.status(400).json({ message: 'Progress must be between 0 and 100' })
  }

  const record = await Progress.findOneAndUpdate(
    { user: req.user._id, moduleId },
    { progress: value, updatedAt: new Date() },
    { upsert: true, new: true }
  )

  res.json(record)
})

export default router
