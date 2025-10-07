'use client'

import React, { useState } from 'react'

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

  const formatSalary = (salary: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(salary)
  }

  const handleApply = async () => {
    setIsApplying(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    setHasApplied(true)
    setIsApplying(false)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center p-4 z-50">
  <div className="bg-white dark:bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {/* Header */}
  <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{job.title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Company Info */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-100 dark:bg-violet-900 rounded-lg flex items-center justify-center">
              <span className="text-primary-600 dark:text-pink-200 font-bold text-lg">
                {job.company.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{job.company}</h3>
              <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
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
            </div>
          </div>

          {/* Match Percentage */}
          <div className="bg-primary-50 dark:bg-violet-900 border border-primary-200 dark:border-violet-800 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-primary-800 dark:text-pink-200 font-medium">Job Match</span>
              <span className="text-primary-600 dark:text-pink-300 font-bold text-lg">{job.matchPercentage}%</span>
            </div>
            <div className="w-full bg-primary-200 dark:bg-violet-800 rounded-full h-2 mt-2">
              <div 
                className="bg-primary-600 dark:bg-pink-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${job.matchPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Full Description */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Job Description</h4>
            <p className="text-gray-700 dark:text-gray-200 leading-relaxed">
              {job.shortDescription} We are looking for a passionate developer who can work 
              independently and as part of a team. You will be responsible for building 
              scalable web applications and collaborating with cross-functional teams.
            </p>
          </div>

          {/* Required Skills */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Required Skills</h4>
            <div className="flex flex-wrap gap-2">
              {job.skillsRequired.map((skill, index) => (
                <span
                  key={index}
                  className="bg-primary-100 dark:bg-gray-800 text-primary-800 dark:text-pink-200 text-sm font-medium px-3 py-1 rounded-full"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Hashtags */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Tags</h4>
            <div className="flex flex-wrap gap-2">
              {job.hashtags.map((hashtag, index) => (
                <span
                  key={index}
                  className="text-primary-600 dark:text-pink-300 text-sm font-medium hover:underline cursor-pointer"
                >
                  {hashtag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 rounded-b-lg">
          {hasApplied ? (
            <div className="text-center">
              <div className="text-green-600 font-semibold mb-2">✅ Application Submitted!</div>
              <p className="text-gray-600 dark:text-gray-300 text-sm">We'll review your application and get back to you soon.</p>
            </div>
          ) : (
            <div className="flex gap-4">
              <button
                onClick={handleApply}
                disabled={isApplying}
                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isApplying ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Applying...
                  </div>
                ) : (
                  'Apply Now'
                )}
              </button>
              <button className="btn-secondary">
                Save Job
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
