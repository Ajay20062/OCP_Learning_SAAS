import mysql from 'mysql2/promise'
import logger from '../services/logger.js'

let pool

export const getDbPool = () => {
  if (!pool) {
    throw new Error('Database pool has not been initialized')
  }
  return pool
}

const connectDB = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ocp_learning_saas',
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
      queueLimit: 0,
    })

    await pool.query('SELECT 1')
    logger.info('Connected to MySQL successfully')
  } catch (error) {
    logger.error('MySQL connection error:', error)
    process.exit(1)
  }
}

export default connectDB
