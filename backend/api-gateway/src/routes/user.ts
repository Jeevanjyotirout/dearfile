import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { body, validationResult } from 'express-validator'
import { authMiddleware } from '../middleware/auth'
import { logger } from '../utils/logger'

const router = Router()
const prisma = new PrismaClient()

// Get user profile
router.get('/profile', authMiddleware, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    // Get usage stats
    const [filesCount, jobsCount] = await Promise.all([
      prisma.file.count({ where: { userId: req.userId } }),
      prisma.job.count({ where: { userId: req.userId } }),
    ])

    res.json({
      success: true,
      data: {
        user,
        stats: {
          filesCount,
          jobsCount,
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// Update user profile
router.patch(
  '/profile',
  authMiddleware,
  [body('name').optional().trim().isLength({ min: 2 })],
  async (req, res, next) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        })
      }

      const { name } = req.body

      const user = await prisma.user.update({
        where: { id: req.userId },
        data: { name },
        select: {
          id: true,
          email: true,
          name: true,
          plan: true,
          updatedAt: true,
        },
      })

      logger.info(`User profile updated: ${user.id}`)

      res.json({
        success: true,
        data: { user },
      })
    } catch (error) {
      next(error)
    }
  }
)

// Get user activity
router.get('/activity', authMiddleware, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20

    const [recentJobs, recentFiles] = await Promise.all([
      prisma.job.findMany({
        where: { userId: req.userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        include: {
          inputFiles: true,
          outputFiles: true,
        },
      }),
      prisma.file.findMany({
        where: { userId: req.userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
    ])

    // Combine and sort by date
    const activity = [
      ...recentJobs.map((job) => ({
        type: 'job',
        action: job.type,
        status: job.status,
        date: job.createdAt,
        data: job,
      })),
      ...recentFiles.map((file) => ({
        type: 'file',
        action: 'upload',
        status: 'completed',
        date: file.createdAt,
        data: file,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    res.json({
      success: true,
      data: { activity: activity.slice(0, limit) },
    })
  } catch (error) {
    next(error)
  }
})

// Get user storage usage
router.get('/storage', authMiddleware, async (req, res, next) => {
  try {
    const files = await prisma.file.findMany({
      where: { userId: req.userId },
      select: { size: true },
    })

    const totalSize = files.reduce((sum, file) => sum + file.size, 0)

    // Plan limits
    const limits: Record<string, number> = {
      free: 1024 * 1024 * 1024, // 1GB
      pro: 1024 * 1024 * 1024 * 100, // 100GB
      enterprise: 1024 * 1024 * 1024 * 1024, // 1TB
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { plan: true },
    })

    const limit = limits[user?.plan || 'free']

    res.json({
      success: true,
      data: {
        used: totalSize,
        limit,
        percentage: Math.round((totalSize / limit) * 100),
        filesCount: files.length,
      },
    })
  } catch (error) {
    next(error)
  }
})

export { router as userRouter }
