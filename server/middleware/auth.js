import jwt from 'jsonwebtoken'
import { getDbPool } from '../config/db.js'

export async function protect(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null

  if (!token) {
    return res.status(401).json({ message: 'No token provided' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const pool = getDbPool()
    const [rows] = await pool.query('SELECT id, email, full_name, role FROM users WHERE id = ?', [decoded.id])
    const user = rows[0]

    if (!user) {
      return res.status(401).json({ message: 'Invalid token' })
    }

    req.user = user
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' })
    }
    return res.status(401).json({ message: 'Token verification failed' })
  }
}
