import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDbPool } from '../config/db.js'
import { protect } from '../middleware/auth.js'
import asyncHandler from '../utils/asyncHandler.js'

const router = express.Router()

router.post('/register', asyncHandler(async (req, res) => {
  const { fullName, email, password } = req.body
  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'fullName, email and password are required' })
  }

  const pool = getDbPool()
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email])
  if (existing.length) {
    return res.status(409).json({ message: 'Email already exists' })
  }

  const passwordHash = await bcrypt.hash(password, Number(process.env.SALT_ROUNDS || 10))
  await pool.query('INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)', [
    fullName,
    email,
    passwordHash,
    'student',
  ])

  return res.status(201).json({ message: 'Account created successfully' })
}))

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' })
  }

  const pool = getDbPool()
  const [rows] = await pool.query('SELECT id, email, full_name, password_hash, role FROM users WHERE email = ?', [email])
  const user = rows[0]

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || '1d',
  })

  return res.json({
    token,
    user: { id: user.id, fullName: user.full_name, email: user.email, role: user.role },
  })
}))

router.get('/profile', protect, asyncHandler(async (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      fullName: req.user.full_name,
      email: req.user.email,
      role: req.user.role,
    },
  })
}))

export default router
