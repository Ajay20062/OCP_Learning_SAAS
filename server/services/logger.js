import winston from 'winston'

const enumerateErrorFormat = winston.format((info) => {
  if (info instanceof Error) {
    info.message = `${info.message}`
    info.stack = info.stack
  }
  return info
})

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    enumerateErrorFormat(),
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({ level: process.env.LOG_LEVEL || 'info' }),
  ],
})

// morgan stream support
logger.stream = {
  write: (message) => {
    logger.info(message.trim())
  },
}

export default logger
