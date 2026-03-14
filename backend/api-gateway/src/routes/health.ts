import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { createClient } from 'redis'
import { logger } from '../utils/logger'

const router = Router()
const prisma = new PrismaClient()

router.get('/', async (req, res) => {
  const healthcheck = {
    uptime: process.uptime(),
    message: 'OK',
    timestamp: new Date().toISOString(),
    services: {
      database: 'unknown',
      redis: 'unknown',
    },
  }

  try {
    // Check database
    await prisma.$queryRaw`SELECT 1`
    healthcheck.services.database = 'connected'
  } catch (error) {
    healthcheck.services.database = 'disconnected'
    logger.error('Database health check failed:', error)
  }

  try {
    // Check Redis
    const redis = createClient({ url: process.env.REDIS_URL })
    await redis.connect()
    await redis.ping()
    await redis.disconnect()
    healthcheck.services.redis = 'connected'
  } catch (error) {
    healthcheck.services.redis = 'disconnected'
    logger.error('Redis health check failed:', error)
  }

  const isHealthy = Object.values(healthcheck.services).every(
    (status) => status === 'connected'
  )

  res.status(isHealthy ? 200 : 503).json(healthcheck)
})

router.get('/ping', (req, res) => {
  res.json({ message: 'pong' })
})

export { router as healthRouter }
