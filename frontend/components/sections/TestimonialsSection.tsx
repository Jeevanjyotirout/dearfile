'use client'

import { motion } from 'framer-motion'
import { StarIcon } from '@heroicons/react/24/solid'
import { QuoteIcon } from '@heroicons/react/24/outline'

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Product Manager',
    company: 'TechCorp',
    image: '/images/avatars/sarah.jpg',
    content: 'DearFile has completely transformed how our team handles documents. The AI features are incredible - we save hours every week on manual processing.',
    rating: 5,
  },
  {
    name: 'Michael Rodriguez',
    role: 'Legal Consultant',
    company: 'LegalPro',
    image: '/images/avatars/michael.jpg',
    content: 'The security features give us peace of mind when handling sensitive client documents. The encryption and automatic deletion are exactly what we needed.',
    rating: 5,
  },
  {
    name: 'Emily Watson',
    role: 'Research Analyst',
    company: 'DataInsights',
    image: '/images/avatars/emily.jpg',
    content: 'The OCR and table extraction features are game-changers. I can process hundreds of research papers in minutes instead of days.',
    rating: 5,
  },
  {
    name: 'David Kim',
    role: 'Operations Director',
    company: 'GlobalTrade Inc',
    image: '/images/avatars/david.jpg',
    content: 'We process thousands of invoices monthly. The batch processing and workflow automation have reduced our processing time by 80%.',
    rating: 5,
  },
  {
    name: 'Lisa Thompson',
    role: 'Freelance Designer',
    company: 'Self-employed',
    image: '/images/avatars/lisa.jpg',
    content: 'As a freelancer, I need tools that just work. DearFile is fast, reliable, and the interface is beautiful. Highly recommend!',
    rating: 5,
  },
  {
    name: 'James Wilson',
    role: 'IT Manager',
    company: 'Enterprise Solutions',
    image: '/images/avatars/james.jpg',
    content: 'The API integration was seamless. We integrated DearFile into our existing workflow within a day. Excellent documentation and support.',
    rating: 5,
  },
]

export function TestimonialsSection() {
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
            Loved by millions
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            See what our users are saying about DearFile. Join millions of satisfied customers worldwide.
          </p>
        </motion.div>

        {/* Testimonials grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-soft hover:shadow-card transition-shadow"
            >
              {/* Quote icon */}
              <div className="mb-4">
                <QuoteIcon className="w-8 h-8 text-primary-200" />
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <StarIcon key={i} className="w-5 h-5 text-accent-400" />
                ))}
              </div>

              {/* Content */}
              <p className="text-slate-600 mb-6 leading-relaxed">"{testimonial.content}"</p>

              {/* Author */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {testimonial.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{testimonial.name}</p>
                  <p className="text-sm text-slate-500">{testimonial.role} at {testimonial.company}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
