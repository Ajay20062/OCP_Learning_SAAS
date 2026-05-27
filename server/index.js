import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import connectDB from './config/db.js'
import { validateEnv } from './config/env.js'
import logger from './services/logger.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import authRoutes from './routes/auth.js'
import moduleRoutes from './routes/modules.js'
import notesRoutes from './routes/notes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: resolve(__dirname, '.env') })
const app = express()
const port = process.env.PORT || 5000

validateEnv()
await connectDB()

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5000', credentials: true }))
app.use(morgan('combined', { stream: logger.stream }))
app.use(cookieParser())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/modules', moduleRoutes)
app.use('/api/notes', notesRoutes)

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Coursera-style LMS API is healthy' })
})

app.use('/api', notFoundHandler)
app.use(express.static(resolve(__dirname, '../frontend')))
app.get('*', (req, res) => {
  res.sendFile(resolve(__dirname, '../frontend/index.html'))
})
app.use(errorHandler)

const server = app.listen(port, () => {
  logger.info(`Server running on http://localhost:${port}`)
})

const shutdown = async (signal) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`)
  server.close(() => {
    logger.info('HTTP server closed')
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
