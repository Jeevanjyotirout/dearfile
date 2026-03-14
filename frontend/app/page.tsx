'use client'

import { motion } from 'framer-motion'
import { HeroSection } from '@/components/sections/HeroSection'
import { ToolsGrid } from '@/components/sections/ToolsGrid'
import { FeaturesSection } from '@/components/sections/FeaturesSection'
import { WorkflowSection } from '@/components/sections/WorkflowSection'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { CTASection } from '@/components/sections/CTASection'
import { StatsSection } from '@/components/sections/StatsSection'

export default function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <HeroSection />
      <StatsSection />
      <ToolsGrid />
      <FeaturesSection />
      <WorkflowSection />
      <TestimonialsSection />
      <CTASection />
    </motion.div>
  )
}
