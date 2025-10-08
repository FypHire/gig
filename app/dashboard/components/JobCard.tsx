'use client'

import React from 'react'
import { Map, Clock, ChevronRight } from 'lucide-react'
import { timeAgo } from '../../utils/mockData'

interface Job {
  id: string
  title: string
  company: string
  type: string
  location: string
  shortDescription: string
  skillsRequired: string[]
  salary: string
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
  return (
    <div 
      onClick={onClick} 
      className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-4 md:p-6 hover:shadow-xl hover:border-primary/20 transition-all duration-200 cursor-pointer group"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
            <div className="flex-1">
              <h3 className="text-lg md:text-xl font-bold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors mb-1">
                {job.title}
              </h3>
              <p className="text-sm md:text-base text-text_secondary-light dark:text-text_secondary-dark font-medium">{job.company}</p>
            </div>
            <div className="flex flex-row sm:flex-col items-start sm:items-end gap-2 sm:gap-0 sm:ml-4">
              <div className="bg-primary text-black text-xs md:text-sm font-bold px-2 md:px-3 py-1 md:py-1.5 rounded-full shadow-sm">
                {job.matchPercentage}% Match
              </div>
              <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark sm:mt-1">
                {timeAgo(job.createdAt)}
              </div>
            </div>
          </div>

          {/* Job Details */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-4">
            <div className="flex items-center gap-1.5 text-xs md:text-sm text-text_secondary-light dark:text-text_secondary-dark">
              <Map size={12} className="md:hidden" />
              <Map size={14} className="hidden md:block" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs md:text-sm text-text_secondary-light dark:text-text_secondary-dark">
              <Clock size={12} className="md:hidden" />
              <Clock size={14} className="hidden md:block" />
              <span>{job.type}</span>
            </div>
            <div className="bg-accent text-black text-xs md:text-sm font-semibold px-2 md:px-3 py-1 md:py-1.5 rounded-lg shadow-sm self-start">
              {job.salary}
            </div>
          </div>

          {/* Description */}
          <p className="text-text_primary-light dark:text-text_primary-dark mb-4 line-clamp-2 leading-relaxed">
            {job.shortDescription}
          </p>

          {/* Skills */}
          <div className="flex flex-wrap gap-1.5 md:gap-2">
            {job.skillsRequired.slice(0, 4).map((skill: string) => (
              <span key={skill} className="text-xs font-medium px-2 md:px-3 py-1 md:py-1.5 rounded-lg bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 text-text_primary-light dark:text-text_primary-dark">
                {skill}
              </span>
            ))}
            {job.skillsRequired.length > 4 && (
              <span className="text-xs font-medium px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-text_secondary-light dark:text-text_secondary-dark">
                +{job.skillsRequired.length - 4} more
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center ml-2 md:ml-4">
          <ChevronRight size={16} className="md:hidden text-text_secondary-light dark:text-text_secondary-dark group-hover:text-primary transition-colors" />
          <ChevronRight size={20} className="hidden md:block text-text_secondary-light dark:text-text_secondary-dark group-hover:text-primary transition-colors" />
        </div>
      </div>
    </div>
  )
}
