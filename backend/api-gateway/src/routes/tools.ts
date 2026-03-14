import { Router } from 'express'
import { Queue } from 'bullmq'
import { authMiddleware } from '../middleware/auth'
import { logger } from '../utils/logger'

const router = Router()

// Redis connection
const redisConnection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
}

// Job queues
const pdfQueue = new Queue('pdf-processing', { connection: redisConnection })
const ocrQueue = new Queue('ocr-processing', { connection: redisConnection })
const compressQueue = new Queue('compress-processing', { connection: redisConnection })
const aiQueue = new Queue('ai-processing', { connection: redisConnection })

// Available tools
const tools = [
  {
    id: 'pdf-to-word',
    name: 'PDF to Word',
    category: 'convert',
    description: 'Convert PDF files to editable Word documents',
    acceptedTypes: ['application/pdf'],
    outputType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    maxFileSize: 100 * 1024 * 1024,
    options: {
      preserveFormatting: { type: 'boolean', default: true },
      ocr: { type: 'boolean', default: false },
    },
  },
  {
    id: 'pdf-to-excel',
    name: 'PDF to Excel',
    category: 'convert',
    description: 'Convert PDF tables to Excel spreadsheets',
    acceptedTypes: ['application/pdf'],
    outputType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    maxFileSize: 100 * 1024 * 1024,
    options: {
      detectTables: { type: 'boolean', default: true },
      ocr: { type: 'boolean', default: false },
    },
  },
  {
    id: 'word-to-pdf',
    name: 'Word to PDF',
    category: 'convert',
    description: 'Convert Word documents to PDF',
    acceptedTypes: [
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    outputType: 'application/pdf',
    maxFileSize: 100 * 1024 * 1024,
    options: {
      compress: { type: 'boolean', default: true },
      password: { type: 'string', default: null },
    },
  },
  {
    id: 'merge-pdf',
    name: 'Merge PDF',
    category: 'edit',
    description: 'Combine multiple PDFs into one',
    acceptedTypes: ['application/pdf'],
    outputType: 'application/pdf',
    maxFileSize: 500 * 1024 * 1024,
    multipleFiles: true,
    options: {
      bookmarkMode: { type: 'string', default: 'auto', enum: ['auto', 'none', 'fileNames'] },
    },
  },
  {
    id: 'split-pdf',
    name: 'Split PDF',
    category: 'edit',
    description: 'Split PDF into multiple files',
    acceptedTypes: ['application/pdf'],
    outputType: 'application/pdf',
    maxFileSize: 100 * 1024 * 1024,
    options: {
      mode: { type: 'string', default: 'range', enum: ['range', 'pages', 'size'] },
      ranges: { type: 'array', default: [] },
    },
  },
  {
    id: 'compress-pdf',
    name: 'Compress PDF',
    category: 'edit',
    description: 'Reduce PDF file size',
    acceptedTypes: ['application/pdf'],
    outputType: 'application/pdf',
    maxFileSize: 500 * 1024 * 1024,
    options: {
      level: { type: 'string', default: 'medium', enum: ['low', 'medium', 'high'] },
      imageQuality: { type: 'number', default: 80, min: 1, max: 100 },
    },
  },
  {
    id: 'ocr',
    name: 'OCR PDF',
    category: 'ai',
    description: 'Extract text from scanned PDFs',
    acceptedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    outputType: 'application/pdf',
    maxFileSize: 100 * 1024 * 1024,
    options: {
      language: { type: 'string', default: 'eng', enum: ['eng', 'spa', 'fra', 'deu', 'ita', 'por', 'rus', 'chi_sim', 'jpn', 'kor', 'ara', 'hin'] },
      searchable: { type: 'boolean', default: true },
    },
  },
  {
    id: 'protect-pdf',
    name: 'Protect PDF',
    category: 'security',
    description: 'Add password protection to PDF',
    acceptedTypes: ['application/pdf'],
    outputType: 'application/pdf',
    maxFileSize: 100 * 1024 * 1024,
    options: {
      password: { type: 'string', required: true },
      permissions: {
        type: 'object',
        default: {
          printing: true,
          copying: true,
          modifying: false,
          annotating: false,
        },
      },
    },
  },
  {
    id: 'ai-summarize',
    name: 'AI Summarize',
    category: 'ai',
    description: 'Generate AI summary of document',
    acceptedTypes: ['application/pdf', 'text/plain'],
    outputType: 'text/plain',
    maxFileSize: 50 * 1024 * 1024,
    options: {
      length: { type: 'string', default: 'medium', enum: ['short', 'medium', 'long'] },
      focus: { type: 'string', default: 'general', enum: ['general', 'key_points', 'executive'] },
    },
  },
  {
    id: 'ai-chat',
    name: 'AI Chat with PDF',
    category: 'ai',
    description: 'Chat with your PDF using AI',
    acceptedTypes: ['application/pdf'],
    outputType: 'application/json',
    maxFileSize: 50 * 1024 * 1024,
    options: {
      model: { type: 'string', default: 'gpt-4' },
    },
  },
]

// Get all tools
router.get('/', (req, res) => {
  const { category } = req.query

  let filteredTools = tools
  if (category) {
    filteredTools = tools.filter((t) => t.category === category)
  }

  res.json({
    success: true,
    data: { tools: filteredTools },
  })
})

// Get tool by ID
router.get('/:id', (req, res) => {
  const tool = tools.find((t) => t.id === req.params.id)

  if (!tool) {
    return res.status(404).json({
      success: false,
      message: 'Tool not found',
    })
  }

  res.json({
    success: true,
    data: { tool },
  })
})

// Execute tool
router.post('/:id/execute', authMiddleware, async (req, res, next) => {
  try {
    const tool = tools.find((t) => t.id === req.params.id)

    if (!tool) {
      return res.status(404).json({
        success: false,
        message: 'Tool not found',
      })
    }

    const { fileIds, options } = req.body

    if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'File IDs are required',
      })
    }

    // Determine which queue to use
    let queue: Queue
    switch (tool.category) {
      case 'ai':
        queue = aiQueue
        break
      case 'convert':
      case 'edit':
        queue = pdfQueue
        break
      case 'security':
        queue = pdfQueue
        break
      default:
        queue = pdfQueue
    }

    // Add job to queue
    const job = await queue.add(
      tool.id,
      {
        tool: tool.id,
        fileIds,
        options: { ...tool.options, ...options },
        userId: req.userId,
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      }
    )

    logger.info(`Job created: ${job.id} for tool ${tool.id} by user ${req.userId}`)

    res.status(201).json({
      success: true,
      data: {
        jobId: job.id,
        status: 'pending',
        tool: tool.id,
      },
    })
  } catch (error) {
    next(error)
  }
})

export { router as toolsRouter }
