'use client'

import { motion } from 'framer-motion'
import {
  ArrowRightIcon,
  CloudArrowUpIcon,
  CogIcon,
  DocumentCheckIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline'

const steps = [
  {
    icon: CloudArrowUpIcon,
    title: 'Upload',
    description: 'Drag and drop your files or select from cloud storage. We support all major formats.',
    color: 'bg-blue-500',
  },
  {
    icon: CogIcon,
    title: 'Process',
    description: 'Our powerful servers process your files instantly using advanced algorithms and AI.',
    color: 'bg-purple-500',
  },
  {
    icon: DocumentCheckIcon,
    title: 'Review',
    description: 'Preview the results and make any adjustments before finalizing your document.',
    color: 'bg-emerald-500',
  },
  {
    icon: ArrowDownTrayIcon,
    title: 'Download',
    description: 'Download your processed files instantly. Files are securely deleted after 1 hour.',
    color: 'bg-amber-500',
  },
]

export function WorkflowSection() {
  return (
    <section className="section-padding bg-white overflow-hidden">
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
            Simple 4-step process
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Get your documents processed in seconds. No complicated setup, no waiting.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connection line */}
          <div className="hidden lg:block absolute top-24 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-200 via-purple-200 to-amber-200" />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative"
              >
                <div className="text-center">
                  {/* Step number */}
                  <div className={`w-12 h-12 ${step.color} rounded-full flex items-center justify-center mx-auto mb-6 relative z-10`}>
                    <span className="text-white font-bold text-lg">{index + 1}</span>
                  </div>

                  {/* Icon */}
                  <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <step.icon className="w-10 h-10 text-slate-600" />
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-600">{step.description}</p>
                </div>

                {/* Arrow (hidden on last item and mobile) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-12 left-full w-full justify-center">
                    <ArrowRightIcon className="w-6 h-6 text-slate-300" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Workflow builder CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-20"
        >
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 md:p-12 text-center">
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Build custom workflows
            </h3>
            <p className="text-slate-300 max-w-2xl mx-auto mb-8">
              Create automated pipelines for your document processing needs.
              Combine multiple tools into a single workflow.
            </p>
            <a href="/workflows" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-slate-900 font-semibold rounded-xl hover:bg-slate-100 transition-colors">
              Try Workflow Builder
              <ArrowRightIcon className="w-5 h-5" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
