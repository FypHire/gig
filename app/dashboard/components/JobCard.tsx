'use client'

import React from 'react'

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

interface JobCardProps {
  job: Job
  onClick: () => void
  isFirst?: boolean
}

export default function JobCard({ job, onClick, isFirst }: JobCardProps) {
  const formatSalary = (salary: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(salary)
  }

  const getTimeAgo = (date: Date) => {
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'now'
    if (diffInHours < 24) return `${diffInHours}h`
    return `${Math.floor(diffInHours / 24)}d`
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
    if (percentage >= 90) return 'bg-emerald-500'
    if (percentage >= 80) return 'bg-blue-500'
    if (percentage >= 70) return 'bg-yellow-500'
    return 'bg-gray-400'
  }

  return (
    <article 
      className={`group cursor-pointer transition-all duration-200 hover:bg-background-light/30 dark:hover:bg-background-dark/30 border-l-4 border-transparent hover:border-primary/20 ${
        isFirst ? 'pt-0' : ''
      }`}
      onClick={onClick}
    >
      <div className="p-4">
        {/* Company Header */}
        <div className="flex items-start gap-3 mb-3">
          {/* Company Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-highlight/20 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
            {job.company.charAt(0)}
          </div>
          
          <div className="flex-1 min-w-0">
            {/* Company and Time */}
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-text-primary-light dark:text-text-primary-dark text-sm">
                {job.company}
              </span>
              <span className="text-text-secondary-light dark:text-text-secondary-dark text-xs">
                is hiring
              </span>
              <span className="text-text-secondary-light dark:text-text-secondary-dark text-xs">
                •
              </span>
              <span className="text-text-secondary-light dark:text-text-secondary-dark text-xs">
                {getTimeAgo(job.createdAt)}
              </span>
            </div>
            
            {/* Job Title - Highlighted */}
            <h3 className="text-base font-bold text-text-primary-light dark:text-text-primary-dark mb-2 group-hover:text-primary transition-colors duration-200">
              <span className="bg-gradient-to-r from-primary to-highlight bg-clip-text text-transparent">
                {job.title}
              </span>
            </h3>
          </div>

          {/* Match Score */}
          <div className="flex items-center gap-1 text-xs">
            <div className={`w-2 h-2 rounded-full ${getMatchColor(job.matchPercentage)}`}></div>
            <span className="text-text-secondary-light dark:text-text-secondary-dark font-medium">
              {job.matchPercentage}%
            </span>
          </div>
        </div>

        {/* Job Description */}
        <div className="mb-3 pl-13">
          <p className="text-text-primary-light dark:text-text-primary-dark text-sm leading-relaxed mb-3">
            {job.shortDescription}
          </p>

          {/* Job Details */}
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getJobTypeColor(job.type)}`}>
              {job.type}
            </span>
            <span className="flex items-center gap-1 text-xs text-text-secondary-light dark:text-text-secondary-dark">
              <span>📍</span>
              {job.location}
            </span>
            <span className="flex items-center gap-1 text-xs text-text-secondary-light dark:text-text-secondary-dark font-medium">
              <span>💰</span>
              {formatSalary(job.salary)}
            </span>
          </div>

          {/* Skills */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {job.skillsRequired.slice(0, 4).map((skill, index) => (
              <span
                key={index}
                className="bg-background-light dark:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark text-xs px-2 py-1 rounded-md border border-border-light dark:border-border-dark"
              >
                {skill}
              </span>
            ))}
            {job.skillsRequired.length > 4 && (
              <span className="text-text-secondary-light dark:text-text-secondary-dark text-xs px-2 py-1">
                +{job.skillsRequired.length - 4}
              </span>
            )}
          </div>

          {/* Hashtags */}
          <div className="flex flex-wrap gap-2">
            {job.hashtags.map((hashtag, index) => (
              <span
                key={index}
                className="text-primary text-xs hover:underline transition-all duration-200"
              >
                {hashtag}
              </span>
            ))}
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between pl-13 pt-2 border-t border-border-light/30 dark:border-border-dark/30">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1 text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-primary transition-colors duration-200">
              <span>💬</span>
              <span>Apply</span>
            </button>
            <button className="flex items-center gap-1 text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-highlight transition-colors duration-200">
              <span>❤️</span>
              <span>Save</span>
            </button>
            <button className="flex items-center gap-1 text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-accent transition-colors duration-200">
              <span>📤</span>
              <span>Share</span>
            </button>
          </div>
          <button className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-text-primary-light dark:hover:text-text-primary-dark transition-colors duration-200">
            View details
          </button>
        </div>
      </div>
    </article>
  )
}
