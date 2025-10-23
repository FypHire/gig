'use client'

import React, { useState, useEffect } from 'react'
import { X, Send, FileText, User, Mail, Phone, Briefcase } from 'lucide-react'
import { useModal } from '../../contexts/ModalContext'
import { useToast } from '../../components/Toaster'
import { applicationApi, jobApi } from '../../utils/api'
import { useUser } from '../../contexts/UserContext'

interface JobApplicationModalProps {
  isOpen: boolean
  onClose: () => void
  jobId: string
  jobTitle: string
  companyName: string
}

export default function JobApplicationModal({
  isOpen,
  onClose,
  jobId,
  jobTitle,
  companyName
}: JobApplicationModalProps) {
  const { user } = useUser()
  const { showSuccess, showError } = useModal()
  const { addToast } = useToast()
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    resume: '',
    phone: '',
    experience: ''
  })

  // Check if user has already applied when modal opens (only if they're not the job poster)
  useEffect(() => {
    const checkApplicationStatus = async () => {
      if (isOpen && user) {
        try {
          const response = await jobApi.checkApplicationStatus(jobId, user._id)
          setHasApplied(response.hasApplied)
        } catch (error) {
          console.error('Error checking application status:', error)
        }
      }
    }

    checkApplicationStatus()
  }, [isOpen, jobId, user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      showError('Please log in to apply for jobs')
      return
    }

    if (hasApplied) {
      showError('You have already applied to this job!')
      return
    }

    setIsSubmitting(true)
    
    try {
      const userDetails = {
        name: user.name,
        email: user.email,
        phone: applicationData.phone,
        experience: applicationData.experience,
        resume: applicationData.resume,
        coverLetter: applicationData.coverLetter
      }

      const response = await applicationApi.applyForJob(jobId, user._id, userDetails)
      
      if (response.success) {
        showSuccess('Application submitted successfully!')
        addToast({
          type: 'success',
          title: 'Application Submitted',
          message: `You have successfully applied for the ${jobTitle} position at ${companyName}.`
        })
        onClose()
        setApplicationData({
          coverLetter: '',
          resume: '',
          phone: '',
          experience: ''
        })
      }
    } catch (error) {
      console.error('Error submitting application:', error)
      showError('Failed to submit application. Please try again.')
      addToast({
        type: 'error',
        title: 'Application Failed',
        message: 'There was an error submitting your application. Please try again.'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto scrollbar-hide">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Send className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Apply for {jobTitle}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {companyName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* User Info */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <User className="w-4 h-4" />
              Your Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={user?.name || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
                />
              </div>
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Phone className="w-4 h-4" />
              Phone Number
            </label>
            <input
              type="tel"
              value={applicationData.phone}
              onChange={(e) => setApplicationData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="Enter your phone number"
            />
          </div>

          {/* Experience */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Briefcase className="w-4 h-4" />
              Years of Experience
            </label>
            <input
              type="text"
              value={applicationData.experience}
              onChange={(e) => setApplicationData(prev => ({ ...prev, experience: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="e.g., 3 years in software development"
            />
          </div>

          {/* Resume Link */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <FileText className="w-4 h-4" />
              Resume/CV Link
            </label>
            <input
              type="url"
              value={applicationData.resume}
              onChange={(e) => setApplicationData(prev => ({ ...prev, resume: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="https://your-resume-link.com"
            />
          </div>

          {/* Cover Letter */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <FileText className="w-4 h-4" />
              Cover Letter
            </label>
            <textarea
              value={applicationData.coverLetter}
              onChange={(e) => setApplicationData(prev => ({ ...prev, coverLetter: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
              placeholder="Tell us why you're interested in this position..."
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || hasApplied}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-colors font-medium ${
                hasApplied 
                  ? 'bg-gray-400 text-white cursor-not-allowed' 
                  : 'bg-primary text-white hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : hasApplied ? (
                <>
                  <Send className="w-4 h-4" />
                  Already Applied
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Application
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
