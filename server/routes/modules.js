import express from 'express'
import { protect } from '../middleware/auth.js'
import { getDbPool } from '../config/db.js'
import asyncHandler from '../utils/asyncHandler.js'

const router = express.Router()
router.use(protect)

router.get('/', asyncHandler(async (req, res) => {
  const pool = getDbPool()
  const [rows] = await pool.query(
    `SELECT m.id, m.title, m.description, COALESCE(p.progress, 0) AS progress
     FROM modules m
     LEFT JOIN module_progress p ON p.module_id = m.id AND p.user_id = ?
     ORDER BY m.id ASC`,
    [req.user.id],
  )
  res.json(rows)
}))

router.post('/:id/progress', asyncHandler(async (req, res) => {
  const moduleId = Number(req.params.id)
  const progress = Number(req.body.progress)

  if (Number.isNaN(moduleId) || Number.isNaN(progress) || progress < 0 || progress > 100) {
    return res.status(400).json({ message: 'Invalid module id or progress' })
  }

  const pool = getDbPool()
  await pool.query(
    `INSERT INTO module_progress (user_id, module_id, progress)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE progress = VALUES(progress), updated_at = CURRENT_TIMESTAMP`,
    [req.user.id, moduleId, progress],
  )

  res.json({ message: 'Progress updated' })
}))

export default router
