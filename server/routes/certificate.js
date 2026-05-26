import express from 'express'
import { protect } from '../middleware/auth.js'
import { modules } from '../data/modules.js'
import Progress from '../models/Progress.js'

const router = express.Router()
router.use(protect)

router.post('/generate', async (req, res) => {
  const { moduleId } = req.body
  const module = modules.find(m => m.id === Number(moduleId))
  if (!module) {
    return res.status(404).json({ message: 'Module not found' })
  }

  const progress = await Progress.findOne({ user: req.user._id, moduleId: module.id })
  if (!progress || progress.progress < 80) {
    return res.status(403).json({ message: 'Complete at least 80% of the module to unlock a certificate' })
  }

  const certificate = {
    userName: req.user.name,
    moduleTitle: module.title,
    issuedAt: new Date().toISOString(),
    certificateId: `OCP-${req.user._id.toString().slice(-6)}-${module.id}`,
    downloadUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/certificate/${module.id}`
  }

  res.json(certificate)
})

export default router
