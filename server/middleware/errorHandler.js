import logger from '../services/logger.js'

export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(err, req, res, next) {
  logger.error('Unhandled request error', {
    message: err.message,
    stack: err.stack,
    path: req.originalUrl,
    method: req.method,
  })

  if (res.headersSent) {
    return next(err)
  }

  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error',
  })
}
