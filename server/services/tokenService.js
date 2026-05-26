import crypto from 'crypto'
import jwt from 'jsonwebtoken'

const ACCESS_TOKEN_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES || '15m'
const EMAIL_TOKEN_EXPIRES = process.env.EMAIL_TOKEN_EXPIRES || '1d'
const RESET_TOKEN_EXPIRES = process.env.RESET_TOKEN_EXPIRES || '1h'

export function createAccessToken(user) {
  const uid = user.id || user._id || user._id?.toString()
  return jwt.sign({ id: uid, role: user.role }, process.env.JWT_SECRET || 'supersecretjwt', { expiresIn: ACCESS_TOKEN_EXPIRES })
}

export function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwt')
}

export function createEmailToken(user) {
  const uid = user.id || user._id || user._id?.toString()
  return jwt.sign({ id: uid, email: user.email }, process.env.EMAIL_SECRET || process.env.JWT_SECRET || 'emailsecret', { expiresIn: EMAIL_TOKEN_EXPIRES })
}

export function verifyEmailToken(token) {
  return jwt.verify(token, process.env.EMAIL_SECRET || process.env.JWT_SECRET || 'emailsecret')
}

export function createResetToken() {
  return crypto.randomBytes(32).toString('hex')
}

export function createRandomToken() {
  return crypto.randomBytes(40).toString('hex')
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}
