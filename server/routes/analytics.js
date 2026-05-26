import express from 'express'
import { protect } from '../middleware/auth.js'
import Progress from '../models/Progress.js'
import { modules } from '../data/modules.js'

const router = express.Router()
router.use(protect)

router.get('/', async (req, res) => {
  const progressRecords = await Progress.find({ user: req.user._id })
  const totalComplete = progressRecords.reduce((sum, item) => sum + item.progress, 0)
  const average = progressRecords.length ? Number((totalComplete / progressRecords.length).toFixed(1)) : 0
  const completion = modules.map(module => {
    const record = progressRecords.find(r => r.moduleId === module.id)
    return {
      title: module.title,
      progress: record ? record.progress : 0,
      topics: module.topics.length
    }
  })

  res.json({
    totalModules: modules.length,
    completedModules: progressRecords.filter(r => r.progress >= 100).length,
    averageProgress: average,
    completion
  })
})

export default router
