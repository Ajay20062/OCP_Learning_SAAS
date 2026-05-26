import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { registerSchema, loginSchema, forgotSchema, resetSchema } from '../validations/authValidations.js'
import User from '../models/User.js'
import RefreshToken from '../models/RefreshToken.js'
import { createAccessToken, createEmailToken, verifyEmailToken, createResetToken, hashToken } from '../services/tokenService.js'
import { sendEmail, buildVerifyEmailTemplate, buildResetPasswordTemplate } from '../services/emailService.js'

const REFRESH_TOKEN_EXPIRES_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 30)
const RESET_TOKEN_EXPIRES_MINUTES = Number(process.env.RESET_TOKEN_EXPIRES_MINUTES || 60)

function getRoleFromEmail(email) {
  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean)
  const instructorEmails = (process.env.INSTRUCTOR_EMAILS || '').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean)
  if (adminEmails.includes(email.toLowerCase())) return 'admin'
  if (instructorEmails.includes(email.toLowerCase())) return 'instructor'
  return 'student'
}

function buildUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    verified: user.verified,
    avatar: user.avatar,
    streak: user.streak,
    xp: user.xp,
    subscriptionPlan: user.subscriptionPlan,
    stripeCustomerId: user.stripeCustomerId,
    subscription: user.subscription,
    createdAt: user.createdAt,
  }
}

async function createRefreshToken(user, req) {
  const token = crypto.randomBytes(64).toString('hex')
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000)
  await RefreshToken.create({
    user: user._id,
    token,
    expiresAt,
    userAgent: req.headers['user-agent'] || 'unknown',
    ipAddress: req.ip || req.connection?.remoteAddress,
  })
  return token
}

function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  })
}

export async function register(req, res) {
  const { error, value } = registerSchema.validate(req.body)
  if (error) return res.status(400).json({ message: error.message })

  const existing = await User.findOne({ email: value.email.toLowerCase() })
  if (existing) {
    return res.status(400).json({ message: 'Email already registered' })
  }

  const role = getRoleFromEmail(value.email)
  const user = await User.create({
    name: value.name,
    email: value.email.toLowerCase(),
    password: value.password,
    role,
    verified: false,
    subscriptionPlan: 'starter',
    subscription: { plan: 'starter', status: 'free', active: false },
  })

  const refreshToken = await createRefreshToken(user, req)
  setRefreshCookie(res, refreshToken)

  const verifyToken = createEmailToken(user)
  const verifyLink = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email/${verifyToken}`
  const emailPayload = buildVerifyEmailTemplate(user.name, verifyLink)
  await sendEmail({ to: user.email, ...emailPayload })

  res.json({ token: createAccessToken(user), user: buildUserResponse(user) })
}

export async function login(req, res) {
  const { error, value } = loginSchema.validate(req.body)
  if (error) return res.status(400).json({ message: error.message })

  const user = await User.findOne({ email: value.email.toLowerCase() }).select('+password +lockUntil +failedLoginAttempts')
  if (!user) return res.status(401).json({ message: 'Invalid credentials' })

  if (user.lockUntil && user.lockUntil > Date.now()) {
    return res.status(423).json({ message: 'Account locked due to failed login attempts. Try again later.' })
  }

  const passwordMatches = await user.comparePassword(value.password)
  if (!passwordMatches) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1
    if (user.failedLoginAttempts >= 5) {
      user.lockUntil = Date.now() + 15 * 60 * 1000
      user.failedLoginAttempts = 0
    }
    await user.save()
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  user.failedLoginAttempts = 0
  user.lockUntil = undefined
  user.lastActive = new Date()
  await user.save()

  const refreshToken = await createRefreshToken(user, req)
  setRefreshCookie(res, refreshToken)

  res.json({ token: createAccessToken(user), user: buildUserResponse(user) })
}

export async function refresh(req, res) {
  const incoming = req.cookies?.refreshToken || req.body?.refreshToken
  if (!incoming) return res.status(401).json({ message: 'Missing refresh token' })

  const tokenDoc = await RefreshToken.findOne({ token: incoming }).populate('user')
  if (!tokenDoc || !tokenDoc.isActive()) {
    return res.status(401).json({ message: 'Refresh token invalid or expired' })
  }

  tokenDoc.revokedAt = new Date()
  tokenDoc.replacedByToken = null
  await tokenDoc.save()

  const newToken = await createRefreshToken(tokenDoc.user, req)
  setRefreshCookie(res, newToken)

  res.json({ token: createAccessToken(tokenDoc.user), user: buildUserResponse(tokenDoc.user) })
}

export async function logout(req, res) {
  const incoming = req.cookies?.refreshToken || req.body?.refreshToken
  if (incoming) {
    await RefreshToken.findOneAndUpdate({ token: incoming }, { revokedAt: new Date() })
  }
  res.clearCookie('refreshToken')
  res.json({ message: 'Successfully logged out' })
}

export async function forgotPassword(req, res) {
  const { error, value } = forgotSchema.validate(req.body)
  if (error) return res.status(400).json({ message: error.message })

  const user = await User.findOne({ email: value.email.toLowerCase() })
  if (!user) {
    return res.json({ message: 'If that email exists, a reset link has been sent.' })
  }

  const resetToken = createResetToken()
  user.passwordResetToken = hashToken(resetToken)
  user.passwordResetExpires = new Date(Date.now() + RESET_TOKEN_EXPIRES_MINUTES * 60 * 1000)
  await user.save()

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`
  const emailPayload = buildResetPasswordTemplate(user.name, resetUrl)
  await sendEmail({ to: user.email, ...emailPayload })

  res.json({ message: 'If that email exists, a reset link has been sent.' })
}

export async function resetPassword(req, res) {
  const { error, value } = resetSchema.validate(req.body)
  if (error) return res.status(400).json({ message: error.message })

  const tokenHash = hashToken(value.token)
  const user = await User.findOne({ passwordResetToken: tokenHash, passwordResetExpires: { $gt: new Date() } })
  if (!user) return res.status(400).json({ message: 'Invalid or expired reset token' })

  user.password = value.password
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined
  await user.save()

  await RefreshToken.updateMany({ user: user._id }, { revokedAt: new Date() })

  const refreshToken = await createRefreshToken(user, req)
  setRefreshCookie(res, refreshToken)

  res.json({ token: createAccessToken(user), user: buildUserResponse(user) })
}

export async function verifyEmail(req, res) {
  const { token } = req.body
  if (!token) return res.status(400).json({ message: 'Missing token' })

  try {
    const decoded = verifyEmailToken(token)
    const user = await User.findById(decoded.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    user.verified = true
    await user.save()
    res.json({ message: 'Email verified successfully' })
  } catch (error) {
    return res.status(400).json({ message: 'Invalid or expired email verification token' })
  }
}

export async function profile(req, res) {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  res.json({ user: buildUserResponse(req.user) })
}

export async function resendVerification(req, res) {
  const user = await User.findById(req.user._id)
  if (!user) return res.status(404).json({ message: 'User not found' })
  if (user.verified) {
    return res.status(400).json({ message: 'Email already verified' })
  }
  const verifyToken = createEmailToken(user)
  const verifyLink = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email/${verifyToken}`
  const emailPayload = buildVerifyEmailTemplate(user.name, verifyLink)
  await sendEmail({ to: user.email, ...emailPayload })
  res.json({ message: 'Verification email sent' })
}
