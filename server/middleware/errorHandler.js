import logger from '../services/logger.js'

export default function errorHandler(err, req, res, next) {
  const status = err.status || 500
  const message = err.message || 'Internal Server Error'

  logger.error('%s %s %d %o', req.method, req.originalUrl, status, { message: err.message, stack: err.stack })

  // hide stack traces in production
  const payload = {
    message,
  }
  if (process.env.NODE_ENV !== 'production') {
    payload.stack = err.stack
  }

  res.status(status).json(payload)
}
