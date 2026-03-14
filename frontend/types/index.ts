export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  plan: 'free' | 'pro' | 'enterprise'
  createdAt: string
  updatedAt: string
}

export interface File {
  id: string
  name: string
  size: number
  type: string
  url: string
  thumbnailUrl?: string
  createdAt: string
  expiresAt: string
}

export interface Tool {
  id: string
  name: string
  description: string
  icon: string
  category: string
  popular?: boolean
  href: string
}

export interface Job {
  id: string
  type: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  inputFiles: File[]
  outputFiles?: File[]
  createdAt: string
  completedAt?: string
  error?: string
}

export interface Workflow {
  id: string
  name: string
  description: string
  steps: WorkflowStep[]
  createdAt: string
  updatedAt: string
}

export interface WorkflowStep {
  id: string
  tool: string
  config: Record<string, any>
  order: number
}

export interface PricingPlan {
  id: string
  name: string
  price: number
  period: 'month' | 'year'
  description: string
  features: string[]
  limits: {
    filesPerMonth: number
    maxFileSize: number
    apiCalls: number
  }
  popular?: boolean
}

export interface ApiKey {
  id: string
  name: string
  key: string
  createdAt: string
  lastUsedAt?: string
}

export type FileType =
  | 'pdf'
  | 'doc'
  | 'docx'
  | 'xls'
  | 'xlsx'
  | 'ppt'
  | 'pptx'
  | 'jpg'
  | 'jpeg'
  | 'png'
  | 'gif'
  | 'webp'
  | 'txt'
  | 'csv'
  | 'html'
  | 'epub'

export type ToolCategory =
  | 'convert'
  | 'edit'
  | 'compress'
  | 'security'
  | 'ocr'
  | 'ai'

export interface ConversionOptions {
  quality?: 'low' | 'medium' | 'high'
  password?: string
  ocr?: boolean
  language?: string
  pages?: number[]
}
