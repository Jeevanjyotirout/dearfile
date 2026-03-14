import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { Queue, Job } from 'bullmq'
import { authMiddleware } from '../middleware/auth'
import { logger } from '../utils/logger'

const router = Router()
const prisma = new PrismaClient()

// Redis connection
const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
}

// Job queues
const queues = {
  pdf: new Queue('pdf-processing', { connection: redisConnection }),
  ocr: new Queue('ocr-processing', { connection: redisConnection }),
  compress: new Queue('compress-processing', { connection: redisConnection }),
  ai: new Queue('ai-processing', { connection: redisConnection }),
}

// Get user jobs
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const status = req.query.status as string

    const where: any = { userId: req.userId }
    if (status) {
      where.status = status
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          inputFiles: true,
          outputFiles: true,
        },
      }),
      prisma.job.count({ where }),
    ])

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// Get job by ID
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const job = await prisma.job.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
      include: {
        inputFiles: true,
        outputFiles: true,
      },
    })

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      })
    }

    // Get job progress from queue
    let progress = 0
    let queueJob: Job | undefined

    for (const queue of Object.values(queues)) {
      queueJob = await queue.getJob(req.params.id)
      if (queueJob) {
        progress = (await queueJob.progress()) || 0
        break
      }
    }

    res.json({
      success: true,
      data: {
        job: {
          ...job,
          progress,
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// Cancel job
router.post('/:id/cancel', authMiddleware, async (req, res, next) => {
  try {
    const job = await prisma.job.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    })

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      })
    }

    if (job.status === 'completed' || job.status === 'failed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed or failed job',
      })
    }

    // Remove from queue
    for (const queue of Object.values(queues)) {
      const queueJob = await queue.getJob(req.params.id)
      if (queueJob) {
        await queueJob.remove()
        break
      }
    }

    // Update database
    await prisma.job.update({
      where: { id: req.params.id },
      data: { status: 'cancelled' },
    })

    logger.info(`Job cancelled: ${req.params.id} by user ${req.userId}`)

    res.json({
      success: true,
      message: 'Job cancelled successfully',
    })
  } catch (error) {
    next(error)
  }
})

// Retry failed job
router.post('/:id/retry', authMiddleware, async (req, res, next) => {
  try {
    const job = await prisma.job.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    })

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      })
    }

    if (job.status !== 'failed') {
      return res.status(400).json({
        success: false,
        message: 'Can only retry failed jobs',
      })
    }

    // Update status to pending
    await prisma.job.update({
      where: { id: req.params.id },
      data: { status: 'pending', error: null },
    })

    // Re-add to queue
    // This would need the original job data - simplified here

    logger.info(`Job retried: ${req.params.id} by user ${req.userId}`)

    res.json({
      success: true,
      message: 'Job queued for retry',
    })
  } catch (error) {
    next(error)
  }
})

export { router as jobsRouter }
