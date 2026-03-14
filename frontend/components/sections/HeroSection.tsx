'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import {
  ArrowRightIcon,
  CloudArrowUpIcon,
  ShieldCheckIcon,
  BoltIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import Link from 'next/link'
import toast from 'react-hot-toast'

const stats = [
  { value: '50M+', label: 'Files Processed' },
  { value: '10M+', label: 'Happy Users' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4.9★', label: 'Rating' },
]

const features = [
  { icon: BoltIcon, text: 'Lightning Fast' },
  { icon: ShieldCheckIcon, text: 'Secure & Private' },
  { icon: SparklesIcon, text: 'AI-Powered' },
]

export function HeroSection() {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setIsUploading(true)
      // Simulate upload progress
      let progress = 0
      const interval = setInterval(() => {
        progress += 10
        setUploadProgress(progress)
        if (progress >= 100) {
          clearInterval(interval)
          setIsUploading(false)
          toast.success('File uploaded successfully!')
          // Redirect to tools page
          window.location.href = '/tools/select'
        }
      }, 200)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc', '.docx'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-excel': ['.xls', '.xlsx'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-powerpoint': ['.ppt', '.pptx'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
    multiple: true,
  })

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50/50 to-slate-50" />

      {/* Animated background shapes */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -top-1/4 -right-1/4 w-[800px] h-[800px] bg-gradient-to-br from-primary-200/30 to-secondary-200/30 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, -90, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -bottom-1/4 -left-1/4 w-[600px] h-[600px] bg-gradient-to-tr from-secondary-200/30 to-primary-200/30 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 container-padding mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-soft mb-6"
            >
              <SparklesIcon className="w-4 h-4 text-accent-500" />
              <span className="text-sm font-medium text-slate-700">Now with AI-powered tools</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6"
            >
              Everything you need to{' '}
              <span className="gradient-text">manage documents</span> in one place
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-slate-600 mb-8 max-w-xl mx-auto lg:mx-0"
            >
              Convert, edit, compress, secure and automate your documents instantly.
              The ultimate toolkit for professionals and businesses.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap justify-center lg:justify-start gap-4 mb-8"
            >
              {features.map((feature) => (
                <div key={feature.text} className="flex items-center gap-2 text-slate-600">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <feature.icon className="w-4 h-4 text-primary-600" />
                  </div>
                  <span className="text-sm font-medium">{feature.text}</span>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Link href="#tools" className="btn-primary inline-flex items-center justify-center gap-2">
                Explore Tools
                <ArrowRightIcon className="w-5 h-5" />
              </Link>
              <Link href="/pricing" className="btn-secondary inline-flex items-center justify-center">
                View Pricing
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="grid grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-200"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl md:text-3xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-xs md:text-sm text-slate-500">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right content - Upload zone */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="relative"
          >
            <div className="relative bg-white rounded-3xl shadow-card p-8 border border-slate-100">
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-accent-400 to-accent-500 rounded-2xl opacity-20 blur-xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-primary-400 to-primary-500 rounded-2xl opacity-20 blur-xl" />

              <div
                {...getRootProps()}
                className={`drop-zone cursor-pointer relative z-10 ${isDragActive ? 'drag-over' : ''}`}
              >
                <input {...getInputProps()} />

                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <motion.div
                      animate={isDragActive ? { scale: [1, 1.1, 1] } : {}}
                      transition={{ duration: 0.3 }}
                    >
                      <CloudArrowUpIcon className={`w-10 h-10 ${isDragActive ? 'text-primary-600' : 'text-primary-500'}`} />
                    </motion.div>
                  </div>

                  {isUploading ? (
                    <div className="space-y-4">
                      <div className="text-lg font-semibold text-slate-900">Uploading...{uploadProgress}%</div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${uploadProgress}%` }}
                          className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-lg font-semibold text-slate-900 mb-2">
                        {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
                      </p>
                      <p className="text-slate-500 mb-6">or click to browse</p>

                      <button className="btn-primary">
                        Upload Files
                      </button>

                      <p className="text-xs text-slate-400 mt-4">
                        Supports PDF, Word, Excel, PowerPoint, Images up to 100MB
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Supported formats */}
              <div className="mt-8 pt-6 border-t border-slate-100">
                <p className="text-xs text-slate-400 text-center mb-4">Supported formats</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {['PDF', 'DOCX', 'XLSX', 'PPTX', 'JPG', 'PNG'].map((format) => (
                    <span
                      key={format}
                      className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full"
                    >
                      {format}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
