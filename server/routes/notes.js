import express from 'express'
import { protect } from '../middleware/auth.js'
import { getDbPool } from '../config/db.js'
import asyncHandler from '../utils/asyncHandler.js'

const router = express.Router()
router.use(protect)

router.get('/', asyncHandler(async (req, res) => {
  const pool = getDbPool()
  const [rows] = await pool.query(
    `SELECT id, module_id AS moduleId, title, content, created_at AS createdAt
     FROM notes
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [req.user.id],
  )
  res.json(rows)
}))

router.post('/', asyncHandler(async (req, res) => {
  const { moduleId, title, content } = req.body
  if (!moduleId || !title || !content) {
    return res.status(400).json({ message: 'moduleId, title and content are required' })
  }

  const pool = getDbPool()
  await pool.query('INSERT INTO notes (user_id, module_id, title, content) VALUES (?, ?, ?, ?)', [
    req.user.id,
    moduleId,
    title,
    content,
  ])
  res.status(201).json({ message: 'Note created' })
}))

export default router
