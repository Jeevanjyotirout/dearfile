'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  SparklesIcon,
  CogIcon,
  CloudIcon,
} from '@heroicons/react/24/outline'

const toolsMenu = [
  {
    name: 'Convert',
    description: 'PDF to Word, Excel, and more',
    href: '/tools/convert',
    icon: DocumentTextIcon,
  },
  {
    name: 'Edit',
    description: 'Edit text, merge, split PDFs',
    href: '/tools/edit',
    icon: CogIcon,
  },
  {
    name: 'Compress',
    description: 'Reduce file size',
    href: '/tools/compress',
    icon: CloudIcon,
  },
  {
    name: 'Security',
    description: 'Protect and secure files',
    href: '/tools/security',
    icon: ShieldCheckIcon,
  },
  {
    name: 'AI Tools',
    description: 'OCR, summarize, extract',
    href: '/tools/ai',
    icon: SparklesIcon,
  },
]

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isToolsOpen, setIsToolsOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/80 backdrop-blur-lg shadow-soft'
          : 'bg-transparent'
      }`}
    >
      <nav className="container-padding mx-auto max-w-7xl">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-xl font-bold gradient-text">DearFile</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {/* Tools Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsToolsOpen(!isToolsOpen)}
                className="flex items-center gap-1 text-slate-600 hover:text-primary-600 font-medium transition-colors"
              >
                Tools
                <ChevronDownIcon className={`w-4 h-4 transition-transform ${isToolsOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isToolsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 mt-4 w-80 bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden"
                  >
                    {toolsMenu.map((tool) => (
                      <Link
                        key={tool.name}
                        href={tool.href}
                        className="flex items-start gap-4 p-4 hover:bg-slate-50 transition-colors group"
                        onClick={() => setIsToolsOpen(false)}
                      >
                        <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                          <tool.icon className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{tool.name}</p>
                          <p className="text-sm text-slate-500">{tool.description}</p>
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link href="/pricing" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">
              Pricing
            </Link>
            <Link href="/api" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">
              API
            </Link>
            <Link href="/about" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">
              About
            </Link>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/login" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">
              Log in
            </Link>
            <Link href="/signup" className="btn-primary text-sm">
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-slate-600 hover:text-primary-600 transition-colors"
          >
            {isMobileMenuOpen ? (
              <XMarkIcon className="w-6 h-6" />
            ) : (
              <Bars3Icon className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-slate-100 overflow-hidden"
            >
              <div className="py-4 space-y-2">
                <p className="px-4 py-2 text-sm font-semibold text-slate-400 uppercase tracking-wider">Tools</p>
                {toolsMenu.map((tool) => (
                  <Link
                    key={tool.name}
                    href={tool.href}
                    className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-slate-50 hover:text-primary-600 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <tool.icon className="w-5 h-5" />
                    {tool.name}
                  </Link>
                ))}
                <div className="border-t border-slate-100 my-4" />
                <Link href="/pricing" className="block px-4 py-3 text-slate-600 hover:bg-slate-50">Pricing</Link>
                <Link href="/api" className="block px-4 py-3 text-slate-600 hover:bg-slate-50">API</Link>
                <Link href="/about" className="block px-4 py-3 text-slate-600 hover:bg-slate-50">About</Link>
                <div className="border-t border-slate-100 my-4" />
                <Link href="/login" className="block px-4 py-3 text-slate-600 hover:bg-slate-50">Log in</Link>
                <Link href="/signup" className="mx-4 btn-primary text-center">
                  Get Started
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  )
}
