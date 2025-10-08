'use client'

import React from 'react'
import { X, Building, Map, Clock } from 'lucide-react'
import { useToast } from '../../components/ToastProvider'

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

interface JobModalProps {
  job: Job | null
  onClose: () => void
}

export default function JobModal({ job, onClose }: JobModalProps) {
  const toast = useToast()
  
  if (!job) return null

  const handleApply = () => {
    toast?.('Application submitted successfully! Good luck!', 'success')
      onClose()
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 animate-fade-in-up">
        <div className="p-4 md:p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl md:text-2xl font-bold text-text_primary-light dark:text-text_primary-dark pr-4">{job.title}</h3>
            <button onClick={onClose} className="text-text_secondary-light dark:text-text_secondary-dark hover:text-danger p-1 transition-colors flex-shrink-0">
              <X size={20} className="md:hidden" />
              <X size={24} className="hidden md:block" />
            </button>
        </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
              <div className="flex items-center gap-1"><Building size={14} className="md:hidden" /><Building size={16} className="hidden md:block" /> {job.company}</div>
              <div className="flex items-center gap-1"><Map size={14} className="md:hidden" /><Map size={16} className="hidden md:block" /> {job.location}</div>
              <div className="flex items-center gap-1"><Clock size={14} className="md:hidden" /><Clock size={16} className="hidden md:block" /> {job.type}</div>
            </div>

            <p className="text-text_primary-light dark:text-text_primary-dark leading-relaxed">
              {job.shortDescription}
              <span className="block mt-2 text-sm italic text-text_secondary-light dark:text-text_secondary-dark">
                (Full description and requirements would be displayed here in a real application.)
                </span>
            </p>

            <div className="flex flex-wrap gap-1.5 md:gap-2 pt-2">
              {job.skillsRequired.map((skill: string) => (
                <span key={skill} className="text-xs font-medium px-2 md:px-3 py-1 rounded-full bg-primary/10 text-black dark:bg-primary-light/20 dark:text-black">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

          <div className="mt-6 flex flex-col sm:flex-row justify-end gap-3">
            <button 
              onClick={onClose} 
              className="px-4 py-2 text-sm font-semibold rounded-lg text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-surface-dark transition-colors order-2 sm:order-1"
            >
              Cancel
            </button>
              <button
                onClick={handleApply}
              className="px-6 py-2 text-sm font-semibold rounded-lg bg-primary text-black hover:bg-primary/90 transition-colors shadow-md shadow-primary/20 order-1 sm:order-2"
            >
                    Apply Now
              </button>
            </div>
        </div>
      </div>
    </div>
  )
}
