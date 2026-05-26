import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import mongoSanitize from 'express-mongo-sanitize'
import morgan from 'morgan'
import hpp from 'hpp'
import logger from './services/logger.js'
import errorHandler from './middleware/errorHandler.js'
import connectDB from './config/db.js'
import authRoutes from './routes/auth.js'
import moduleRoutes from './routes/modules.js'
import analyticsRoutes from './routes/analytics.js'
import notesRoutes from './routes/notes.js'
import certificateRoutes from './routes/certificate.js'
import billingRoutes from './routes/billing.js'
import adminRoutes from './routes/admin.js'
import webhookRoutes from './routes/webhook.js'
import aiRoutes from './routes/ai.js'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const port = process.env.PORT || 5000

connectDB()

// Trust proxy when running behind load balancers (for secure cookies and rate-limiting)
if (process.env.TRUST_PROXY === 'true' || process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1)
}

// Security middlewares
app.use(helmet({ contentSecurityPolicy: false }))
app.use(hpp())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }))
app.use(mongoSanitize())
app.use(cookieParser())

// HTTP request logging
app.use(morgan(process.env.MORGAN_FORMAT || 'combined', { stream: logger.stream }))

// rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: Number(process.env.AUTH_RATE_LIMIT || 100),
  standardHeaders: true,
  legacyHeaders: false,
})

const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: Number(process.env.GLOBAL_RATE_LIMIT || 300),
  standardHeaders: true,
  legacyHeaders: false,
})

app.use(globalLimiter)

app.use('/webhook', express.raw({ type: 'application/json' }), webhookRoutes)
app.use(express.json({ limit: '10kb' }))
app.use('/api/auth', authLimiter)

app.use('/api/auth', authRoutes)
app.use('/api/modules', moduleRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/notes', notesRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/certificates', certificateRoutes)
app.use('/api/billing', billingRoutes)
app.use('/api/admin', adminRoutes)

// centralized error handler (must be after routes)
app.use(errorHandler)

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(resolve(__dirname, '../dist')))
  app.get('*', (req, res) => {
    res.sendFile(resolve(__dirname, '../dist/index.html'))
  })
}

app.get('/', (req, res) => {
  res.json({ message: 'OCP SaaS API is running' })
})

app.listen(port, () => {
  logger.info(`Server running on http://localhost:${port}`)
})
