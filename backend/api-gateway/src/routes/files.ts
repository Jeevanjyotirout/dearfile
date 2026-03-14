import { Router } from 'express'
import { PrismaClient } from '@prisma/client'
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import multer from 'multer'
import { v4 as uuidv4 } from 'uuid'
import { authMiddleware } from '../middleware/auth'
import { logger } from '../utils/logger'

const router = Router()
const prisma = new PrismaClient()

// S3 configuration
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
})

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'dearfile-uploads'

// Multer configuration for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 1024 * 1024 * 1024, // 1GB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'text/plain',
      'text/csv',
      'text/html',
    ]

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type'))
    }
  },
})

// Upload file
router.post('/upload', authMiddleware, upload.array('files', 50), async (req, res, next) => {
  try {
    const files = req.files as Express.Multer.File[]

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded',
      })
    }

    const uploadedFiles = await Promise.all(
      files.map(async (file) => {
        const fileId = uuidv4()
        const key = `uploads/${req.userId}/${fileId}/${file.originalname}`

        // Upload to S3
        await s3Client.send(
          new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
            Metadata: {
              userId: req.userId || '',
              originalName: file.originalname,
            },
          })
        )

        // Save to database
        const dbFile = await prisma.file.create({
          data: {
            id: fileId,
            name: file.originalname,
            size: file.size,
            type: file.mimetype,
            key,
            userId: req.userId || '',
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
          },
        })

        // Generate presigned URL
        const url = await getSignedUrl(
          s3Client,
          new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: key,
          }),
          { expiresIn: 3600 }
        )

        return {
          id: dbFile.id,
          name: dbFile.name,
          size: dbFile.size,
          type: dbFile.type,
          url,
          expiresAt: dbFile.expiresAt,
        }
      })
    )

    logger.info(`Files uploaded: ${uploadedFiles.length} files by user ${req.userId}`)

    res.status(201).json({
      success: true,
      data: { files: uploadedFiles },
    })
  } catch (error) {
    next(error)
  }
})

// Get user files
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 20
    const skip = (page - 1) * limit

    const [files, total] = await Promise.all([
      prisma.file.findMany({
        where: { userId: req.userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.file.count({
        where: { userId: req.userId },
      }),
    ])

    // Generate presigned URLs
    const filesWithUrls = await Promise.all(
      files.map(async (file) => {
        const url = await getSignedUrl(
          s3Client,
          new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: file.key,
          }),
          { expiresIn: 3600 }
        )

        return {
          ...file,
          url,
        }
      })
    )

    res.json({
      success: true,
      data: {
        files: filesWithUrls,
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

// Get file by ID
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const file = await prisma.file.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    })

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      })
    }

    const url = await getSignedUrl(
      s3Client,
      new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: file.key,
      }),
      { expiresIn: 3600 }
    )

    res.json({
      success: true,
      data: {
        file: {
          ...file,
          url,
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// Delete file
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const file = await prisma.file.findFirst({
      where: {
        id: req.params.id,
        userId: req.userId,
      },
    })

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      })
    }

    // Delete from S3
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: file.key,
      })
    )

    // Delete from database
    await prisma.file.delete({
      where: { id: req.params.id },
    })

    logger.info(`File deleted: ${file.id} by user ${req.userId}`)

    res.json({
      success: true,
      message: 'File deleted successfully',
    })
  } catch (error) {
    next(error)
  }
})

export { router as filesRouter }
