'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'

interface Job {
  id: string
  title: string
  company: string
  type: string
  location: string
  shortDescription: string
  skillsRequired: string[]
  salary: number
  hashtags: string[]
  createdAt: Date
  matchPercentage: number
}

interface JobModalProps {
  job: Job
  onClose: () => void
}

export default function JobModal({ job, onClose }: JobModalProps) {
  const [isApplying, setIsApplying] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Ensure component is mounted before rendering portal
  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (!mounted) return
    
    const originalStyle = window.getComputedStyle(document.body).overflow
    document.body.style.overflow = 'hidden'
    
    return () => {
      document.body.style.overflow = originalStyle
    }
  }, [mounted])

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  // Handle backdrop click to close modal
  const handleBackdropClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  const formatSalary = (salary: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(salary)
  }

  const getJobTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'full-time':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800'
      case 'part-time':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800'
      case 'contract':
        return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800'
      case 'internship':
        return 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800'
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300 dark:border-gray-800'
    }
  }

  const getMatchColor = (percentage: number) => {
    if (percentage >= 90) return 'from-emerald-500 to-emerald-600'
    if (percentage >= 80) return 'from-blue-500 to-blue-600'
    if (percentage >= 70) return 'from-yellow-500 to-yellow-600'
    return 'from-gray-400 to-gray-500'
  }

  const handleApply = async () => {
    setIsApplying(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    setHasApplied(true)
    setIsApplying(false)
  }

  const handleSave = () => {
    setIsSaved(!isSaved)
  }

  const getTimeAgo = (date: Date) => {
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Posted just now'
    if (diffInHours < 24) return `Posted ${diffInHours}h ago`
    return `Posted ${Math.floor(diffInHours / 24)}d ago`
  }

  const modalContent = (
    <div 
      className="modal-overlay bg-black/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div 
        className="surface-card max-w-2xl w-full max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-highlight/20 flex items-center justify-center text-sm font-bold text-primary">
              {job.company.charAt(0)}
            </div>
            <div>
              <h2 className="text-lg font-bold bg-gradient-to-r from-primary to-highlight bg-clip-text text-transparent">
                {job.title}
              </h2>
              <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                {job.company} • {getTimeAgo(job.createdAt)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-background-light dark:hover:bg-background-dark flex items-center justify-center text-text-secondary-light dark:text-text-secondary-dark hover:text-text-primary-light dark:hover:text-text-primary-dark transition-all duration-200"
          >
            <span className="text-xl">×</span>
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-200px)]" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <div className="p-6 space-y-6">
            {/* Job Details Header */}
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium border ${getJobTypeColor(job.type)}`}>
                {job.type}
              </span>
              <span className="flex items-center gap-1.5 text-sm text-text-secondary-light dark:text-text-secondary-dark">
                <span>📍</span>
                {job.location}
              </span>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                <span>💰</span>
                {formatSalary(job.salary)}
              </span>
            </div>

            {/* Match Score */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-primary/5 to-highlight/5 dark:from-primary/10 dark:to-highlight/10 p-4 border border-primary/10 dark:border-primary/20">
              <div className="flex items-center justify-between mb-3">
                <span className="text-text-primary-light dark:text-text-primary-dark font-semibold">Match Score</span>
                <span className="text-2xl font-bold bg-gradient-to-r from-primary to-highlight bg-clip-text text-transparent">
                  {job.matchPercentage}%
                </span>
              </div>
              <div className="w-full bg-background-light dark:bg-background-dark rounded-full h-2">
                <div 
                  className={`bg-gradient-to-r ${getMatchColor(job.matchPercentage)} h-2 rounded-full transition-all duration-500 ease-out`}
                  style={{ width: `${job.matchPercentage}%` }}
                ></div>
              </div>
              <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-2">
                Based on your skills and preferences
              </p>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-3">About this role</h4>
              <div className="prose prose-sm max-w-none text-text-primary-light dark:text-text-primary-dark">
                <p className="leading-relaxed mb-4">
                  {job.shortDescription}
                </p>
                <p className="leading-relaxed">
                  We are looking for a passionate professional who can work independently and as part of a team. 
                  You will be responsible for building scalable solutions and collaborating with cross-functional teams 
                  to deliver exceptional results.
                </p>
              </div>
            </div>

            {/* Required Skills */}
            <div>
              <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-3">Required Skills</h4>
              <div className="flex flex-wrap gap-2">
                {job.skillsRequired.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-primary/10 text-primary border border-primary/20 text-sm font-medium px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors duration-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Company Culture */}
            <div>
              <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-3">What we offer</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: '🏥', text: 'Health & Dental Insurance' },
                  { icon: '🏖️', text: 'Flexible PTO' },
                  { icon: '💻', text: 'Remote Work Options' },
                  { icon: '📚', text: 'Learning & Development' }
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm text-text-secondary-light dark:text-text-secondary-dark">
                    <span className="text-base">{benefit.icon}</span>
                    {benefit.text}
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-3">Tags</h4>
              <div className="flex flex-wrap gap-2">
                {job.hashtags.map((hashtag, index) => (
                  <span
                    key={index}
                    className="text-primary text-sm hover:text-primary-hover cursor-pointer hover:underline transition-colors duration-200"
                  >
                    {hashtag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark">
          {hasApplied ? (
            <div className="text-center py-4">
              <div className="inline-flex items-center gap-2 text-accent font-semibold mb-2">
                <span className="text-xl">✅</span>
                Application Submitted!
              </div>
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm">
                We'll review your application and get back to you soon.
              </p>
            </div>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={handleApply}
                disabled={isApplying}
                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
              >
                {isApplying ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Applying...
                  </div>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <span>💼</span>
                    Apply Now
                  </span>
                )}
              </button>
              <button 
                onClick={handleSave}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  isSaved 
                    ? 'bg-highlight/10 text-highlight border border-highlight/20' 
                    : 'btn-secondary'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>{isSaved ? '❤️' : '🤍'}</span>
                  {isSaved ? 'Saved' : 'Save'}
                </span>
              </button>
              <button className="btn-secondary">
                <span className="flex items-center gap-2">
                  <span>📤</span>
                  Share
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  // Don't render anything on server-side or before mounting
  if (!mounted) return null

  // Render modal using portal to document body
  return createPortal(modalContent, document.body)
}
