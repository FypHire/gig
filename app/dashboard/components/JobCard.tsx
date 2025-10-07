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
}

export default function JobCard({ job, onClick }: JobCardProps) {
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
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    return `${Math.floor(diffInHours / 24)}d ago`
  }

  return (
    <div 
      className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{job.title}</h3>
            <span className="bg-primary-100 dark:bg-violet-900 text-primary-800 dark:text-pink-200 text-xs font-medium px-2 py-1 rounded-full">
              {job.matchPercentage}% match
            </span>
          </div>
          <p className="text-gray-600 dark:text-gray-300 font-medium">{job.company}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500 dark:text-gray-400">{getTimeAgo(job.createdAt)}</p>
        </div>
      </div>

      {/* Job Details */}
  <div className="flex items-center gap-4 mb-4 text-sm text-gray-600 dark:text-gray-300">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          {job.type}
        </span>
        <span className="flex items-center gap-1">
          <span>📍</span>
          {job.location}
        </span>
        <span className="flex items-center gap-1">
          <span>💰</span>
          {formatSalary(job.salary)}
        </span>
      </div>

      {/* Description */}
  <p className="text-gray-700 dark:text-gray-200 mb-4 line-clamp-2">{job.shortDescription}</p>

      {/* Skills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {job.skillsRequired.slice(0, 3).map((skill, index) => (
          <span
            key={index}
            className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-xs font-medium px-2 py-1 rounded"
          >
            {skill}
          </span>
        ))}
        {job.skillsRequired.length > 3 && (
          <span className="text-gray-500 dark:text-gray-400 text-xs">
            +{job.skillsRequired.length - 3} more
          </span>
        )}
      </div>

      {/* Hashtags */}
      <div className="flex flex-wrap gap-1">
        {job.hashtags.map((hashtag, index) => (
          <span
            key={index}
            className="text-primary-600 text-sm font-medium hover:underline"
          >
            {hashtag}
          </span>
        ))}
      </div>
    </div>
  )
}
