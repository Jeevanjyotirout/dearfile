import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import hpp from 'hpp'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'

import { errorHandler } from './middleware/errorHandler'
import { requestLogger } from './middleware/requestLogger'
import { healthRouter } from './routes/health'
import { authRouter } from './routes/auth'
import { filesRouter } from './routes/files'
import { toolsRouter } from './routes/tools'
import { jobsRouter } from './routes/jobs'
import { userRouter } from './routes/user'
import { webhookRouter } from './routes/webhooks'
import { logger } from './utils/logger'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", process.env.FRONTEND_URL || 'http://localhost:3000'],
    },
  },
}))

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
})

app.use('/api/', limiter)

// Body parsing
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(cookieParser())

// Security
app.use(hpp()) // Prevent HTTP Parameter Pollution

// Compression
app.use(compression())

// Logging
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }))
app.use(requestLogger)

// Routes
app.use('/health', healthRouter)
app.use('/api/auth', authRouter)
app.use('/api/files', filesRouter)
app.use('/api/tools', toolsRouter)
app.use('/api/jobs', jobsRouter)
app.use('/api/user', userRouter)
app.use('/webhooks', webhookRouter)

// API Documentation
app.get('/api', (req, res) => {
  res.json({
    name: 'DearFile API',
    version: '1.0.0',
    documentation: '/api/docs',
    endpoints: {
      auth: '/api/auth',
      files: '/api/files',
      tools: '/api/tools',
      jobs: '/api/jobs',
      user: '/api/user',
    },
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  })
})

// Error handler
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 API Gateway running on port ${PORT}`)
  logger.info(`📚 Environment: ${process.env.NODE_ENV || 'development'}`)
})

export default app
