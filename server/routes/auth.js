import express from 'express'
import { protect } from '../middleware/auth.js'
import { register, login, refresh, logout, forgotPassword, resetPassword, verifyEmail, profile, resendVerification } from '../controllers/authController.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.post('/refresh', refresh)
router.post('/logout', protect, logout)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)
router.post('/verify-email', verifyEmail)
router.post('/resend-verification', protect, resendVerification)
router.get('/profile', protect, profile)

export default router
