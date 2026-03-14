'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  DocumentArrowUpIcon,
  DocumentArrowDownIcon,
  DocumentDuplicateIcon,
  DocumentMinusIcon,
  DocumentPlusIcon,
  DocumentTextIcon,
  PhotoIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  EyeIcon,
  ScissorsIcon,
  ArrowsPointingOutIcon,
  SparklesIcon,
  TableCellsIcon,
  LanguageIcon,
  ChatBubbleBottomCenterTextIcon,
  CloudArrowDownIcon,
  Cog6ToothIcon,
  BeakerIcon,
  DocumentMagnifyingGlassIcon,
  FingerPrintIcon,
} from '@heroicons/react/24/outline'

const toolCategories = [
  {
    id: 'convert',
    name: 'Convert',
    description: 'Convert between different document formats',
    color: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50',
    iconColor: 'text-blue-600',
    tools: [
      { name: 'PDF to Word', icon: DocumentArrowDownIcon, href: '/tools/pdf-to-word', popular: true },
      { name: 'PDF to Excel', icon: TableCellsIcon, href: '/tools/pdf-to-excel', popular: true },
      { name: 'PDF to PowerPoint', icon: DocumentArrowDownIcon, href: '/tools/pdf-to-pptx' },
      { name: 'PDF to JPG', icon: PhotoIcon, href: '/tools/pdf-to-jpg' },
      { name: 'Word to PDF', icon: DocumentArrowUpIcon, href: '/tools/word-to-pdf', popular: true },
      { name: 'Excel to PDF', icon: DocumentArrowUpIcon, href: '/tools/excel-to-pdf' },
      { name: 'Image to PDF', icon: PhotoIcon, href: '/tools/image-to-pdf' },
      { name: 'PDF to HTML', icon: DocumentTextIcon, href: '/tools/pdf-to-html' },
    ],
  },
  {
    id: 'edit',
    name: 'Edit',
    description: 'Edit and manipulate PDF documents',
    color: 'from-emerald-500 to-emerald-600',
    bgColor: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    tools: [
      { name: 'Merge PDF', icon: DocumentPlusIcon, href: '/tools/merge-pdf', popular: true },
      { name: 'Split PDF', icon: DocumentMinusIcon, href: '/tools/split-pdf' },
      { name: 'Edit PDF', icon: DocumentTextIcon, href: '/tools/edit-pdf' },
      { name: 'Compress PDF', icon: CloudArrowDownIcon, href: '/tools/compress-pdf', popular: true },
      { name: 'Rotate PDF', icon: Cog6ToothIcon, href: '/tools/rotate-pdf' },
      { name: 'Reorder Pages', icon: ArrowsPointingOutIcon, href: '/tools/reorder-pdf' },
      { name: 'Extract Pages', icon: ScissorsIcon, href: '/tools/extract-pages' },
      { name: 'Delete Pages', icon: DocumentMinusIcon, href: '/tools/delete-pages' },
    ],
  },
  {
    id: 'security',
    name: 'Security',
    description: 'Protect and secure your documents',
    color: 'from-amber-500 to-amber-600',
    bgColor: 'bg-amber-50',
    iconColor: 'text-amber-600',
    tools: [
      { name: 'Protect PDF', icon: LockClosedIcon, href: '/tools/protect-pdf' },
      { name: 'Unlock PDF', icon: ShieldCheckIcon, href: '/tools/unlock-pdf' },
      { name: 'Add Watermark', icon: DocumentTextIcon, href: '/tools/watermark-pdf' },
      { name: 'Sign PDF', icon: FingerPrintIcon, href: '/tools/sign-pdf', popular: true },
      { name: 'Redact PDF', icon: EyeIcon, href: '/tools/redact-pdf' },
      { name: 'Compare PDF', icon: DocumentDuplicateIcon, href: '/tools/compare-pdf' },
      { name: 'Repair PDF', icon: Cog6ToothIcon, href: '/tools/repair-pdf' },
      { name: 'Metadata Editor', icon: DocumentMagnifyingGlassIcon, href: '/tools/metadata' },
    ],
  },
  {
    id: 'ai',
    name: 'AI Tools',
    description: 'AI-powered document intelligence',
    color: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50',
    iconColor: 'text-purple-600',
    tools: [
      { name: 'OCR PDF', icon: EyeIcon, href: '/tools/ocr', popular: true },
      { name: 'AI Summarize', icon: SparklesIcon, href: '/tools/ai-summarize', popular: true },
      { name: 'AI Translate', icon: LanguageIcon, href: '/tools/ai-translate' },
      { name: 'Table Extractor', icon: TableCellsIcon, href: '/tools/extract-tables' },
      { name: 'AI Chat with PDF', icon: ChatBubbleBottomCenterTextIcon, href: '/tools/ai-chat', popular: true },
      { name: 'Data Extraction', icon: DocumentMagnifyingGlassIcon, href: '/tools/extract-data' },
      { name: 'Auto Tagging', icon: SparklesIcon, href: '/tools/auto-tag' },
      { name: 'Smart Classify', icon: BeakerIcon, href: '/tools/classify' },
    ],
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
}

export function ToolsGrid() {
  return (
    <section id="tools" className="section-padding bg-white">
      <div className="container-padding mx-auto max-w-7xl">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            All the tools you need
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Powerful document processing tools for every task. Convert, edit, secure, and automate your workflow.
          </p>
        </motion.div>

        {/* Tools by category */}
        <div className="space-y-16">
          {toolCategories.map((category) => (
            <motion.div
              key={category.id}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={containerVariants}
            >
              {/* Category header */}
              <div className="flex items-center gap-4 mb-8">
                <div className={`w-12 h-12 ${category.bgColor} rounded-xl flex items-center justify-center`}>
                  <SparklesIcon className={`w-6 h-6 ${category.iconColor}`} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{category.name}</h3>
                  <p className="text-slate-500">{category.description}</p>
                </div>
              </div>

              {/* Tools grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {category.tools.map((tool) => (
                  <motion.div key={tool.name} variants={itemVariants}>
                    <Link
                      href={tool.href}
                      className="group relative block p-6 bg-slate-50 rounded-2xl hover:bg-white hover:shadow-card transition-all duration-300 hover:-translate-y-1"
                    >
                      {/* Popular badge */}

                      {tool.popular && (
                        <span className="absolute top-3 right-3 px-2 py-0.5 bg-gradient-to-r from-accent-400 to-accent-500 text-white text-xs font-semibold rounded-full">
                          Popular
                        </span>
                      )}

                      <div className={`w-12 h-12 ${category.bgColor} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <tool.icon className={`w-6 h-6 ${category.iconColor}`} />
                      </div>

                      <h4 className="font-semibold text-slate-900 mb-1 group-hover:text-primary-600 transition-colors">
                        {tool.name}
                      </h4>

                      <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${category.color} rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity`} />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* View all button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-12"
        >
          <Link href="/tools" className="btn-secondary inline-flex items-center gap-2">
            View All Tools
            <SparklesIcon className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
