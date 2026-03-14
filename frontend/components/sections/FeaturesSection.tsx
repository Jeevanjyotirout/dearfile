'use client'

import { motion } from 'framer-motion'
import {
  BoltIcon,
  ShieldCheckIcon,
  CloudIcon,
  CpuChipIcon,
  LockClosedIcon,
  GlobeAltIcon,
  DocumentCheckIcon,
  SwatchIcon,
} from '@heroicons/react/24/outline'

const features = [
  {
    icon: BoltIcon,
    title: 'Lightning Fast',
    description: 'Process documents in seconds with our optimized cloud infrastructure. Handle large files with ease.',
    color: 'from-amber-400 to-orange-500',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Bank-Grade Security',
    description: '256-bit SSL encryption, automatic file deletion, and GDPR compliance. Your data is always protected.',
    color: 'from-emerald-400 to-emerald-600',
  },
  {
    icon: CloudIcon,
    title: 'Cloud Processing',
    description: 'No software installation needed. Process files directly in your browser from any device, anywhere.',
    color: 'from-blue-400 to-blue-600',
  },
  {
    icon: CpuChipIcon,
    title: 'AI-Powered',
    description: 'Advanced AI for OCR, document summarization, data extraction, and intelligent automation.',
    color: 'from-purple-400 to-purple-600',
  },
  {
    icon: LockClosedIcon,
    title: 'Privacy First',
    description: 'Files are automatically deleted after processing. We never store or share your documents.',
    color: 'from-rose-400 to-rose-600',
  },
  {
    icon: GlobeAltIcon,
    title: 'Multi-Language',
    description: 'Support for 50+ languages including OCR, translation, and document processing capabilities.',
    color: 'from-cyan-400 to-cyan-600',
  },
  {
    icon: DocumentCheckIcon,
    title: 'High Accuracy',
    description: 'Industry-leading conversion accuracy with advanced algorithms and quality assurance.',
    color: 'from-indigo-400 to-indigo-600',
  },
  {
    icon: SwatchIcon,
    title: 'Batch Processing',
    description: 'Process multiple files simultaneously. Save time with our powerful batch operations.',
    color: 'from-pink-400 to-pink-600',
  },
]

export function FeaturesSection() {
  return (
    <section className="section-padding bg-slate-50">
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
            Why choose DearFile?
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Built for professionals who demand the best. Experience the difference with our advanced features.
          </p>
        </motion.div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group relative bg-white rounded-2xl p-6 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>

              <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{feature.description}</p>

              {/* Hover gradient border */}
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
