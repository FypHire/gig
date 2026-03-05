'use client'

import React, { useState, useEffect } from 'react'
import { X, Send, FileText, User, Mail, Phone, Briefcase } from 'lucide-react'
import { useModalStore as useModal } from '../../stores/modalStore'
import { useToast } from '../../components/Toaster'
import { applicationApi, jobApi } from '../../utils/api'
import { useUserStore as useUser } from '../../stores/userStore'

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
  const [jobDetails, setJobDetails] = useState<any>(null)
  const [applicationData, setApplicationData] = useState({
    phone: '',
    experience: '',
    customQuestionAnswers: {} as { [key: string]: string }
  })

  // Check if user has already applied and load job details when modal opens
  useEffect(() => {
    const loadData = async () => {
      if (isOpen && user) {
        try {
          // Reset state when modal opens
          setJobDetails(null)
          setApplicationData({
            phone: '',
            experience: '',
            customQuestionAnswers: {}
          })
          
          // Check application status
          const response = await jobApi.checkApplicationStatus(jobId, user._id)
          setHasApplied(response.hasApplied)
          
          // Load job details to get custom questions
          console.log('=== Loading job details for application ===')
          console.log('Job ID:', jobId)
          const jobResponse = await jobApi.getJobById(jobId)
          console.log('Full job response:', jobResponse)
          console.log('Job object:', jobResponse.job)
          console.log('Custom questions raw:', jobResponse.job?.customQuestions)
          console.log('Custom questions type:', typeof jobResponse.job?.customQuestions)
          console.log('Is array?', Array.isArray(jobResponse.job?.customQuestions))
          console.log('Length:', jobResponse.job?.customQuestions?.length)
          
          if (jobResponse.job?.customQuestions) {
            console.log('Custom questions JSON:', JSON.stringify(jobResponse.job.customQuestions, null, 2))
          }
          
          setJobDetails(jobResponse.job)
          
          // Initialize custom question answers
          if (jobResponse.job?.customQuestions && Array.isArray(jobResponse.job.customQuestions) && jobResponse.job.customQuestions.length > 0) {
            console.log('Processing custom questions array...')
            const initialAnswers: { [key: string]: string } = {}
            jobResponse.job.customQuestions.forEach((q: any, index: number) => {
              console.log(`Question ${index}:`, q)
              if (q && q.questionId && q.question && q.question.trim() !== '') {
                initialAnswers[q.questionId] = ''
                console.log(`✓ Added question: ${q.questionId} - "${q.question}"`)
              } else {
                console.log(`✗ Skipped invalid question ${index}:`, q)
              }
            })
            if (Object.keys(initialAnswers).length > 0) {
              setApplicationData(prev => ({
                ...prev,
                customQuestionAnswers: initialAnswers
              }))
              console.log('✓ Initialized custom question answers:', initialAnswers)
            } else {
              console.log('✗ No valid custom questions found (all empty or invalid)')
            }
          } else {
            console.log('✗ No custom questions found in job or empty array')
            console.log('  - customQuestions exists?', !!jobResponse.job?.customQuestions)
            console.log('  - Is array?', Array.isArray(jobResponse.job?.customQuestions))
            console.log('  - Length:', jobResponse.job?.customQuestions?.length)
          }
        } catch (error) {
          console.error('Error loading data:', error)
        }
      } else if (!isOpen) {
        // Reset state when modal closes
        setJobDetails(null)
        setApplicationData({
          phone: '',
          experience: '',
          customQuestionAnswers: {}
        })
      }
    }

    loadData()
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

    // Check if user has a resume
    if (!user.resumes || user.resumes.length === 0) {
      showError('Please upload a resume in your profile before applying to jobs.')
      addToast({
        type: 'error',
        title: 'No Resume Found',
        message: 'Please upload a resume in your profile before applying to jobs.'
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      // Get the latest resume from user's profile
      let latestResumeUrl = null
      if (user.resumes && user.resumes.length > 0) {
        // Sort resumes by uploadedAt date (newest first) and get the latest
        const sortedResumes = [...user.resumes].sort((a: any, b: any) => {
          const dateA = new Date(a.uploadedAt || 0).getTime()
          const dateB = new Date(b.uploadedAt || 0).getTime()
          return dateB - dateA
        })
        latestResumeUrl = sortedResumes[0]?.url || null
      }

      // Validate required custom questions
      if (jobDetails?.customQuestions) {
        const missingRequired = jobDetails.customQuestions.find((q: any) => 
          q.required && !applicationData.customQuestionAnswers[q.questionId]?.trim()
        )
        if (missingRequired) {
          showError(`Please answer the required question: ${missingRequired.question}`)
          setIsSubmitting(false)
          return
        }
      }

      const userDetails = {
        name: user.name,
        email: user.email,
        phone: applicationData.phone,
        experience: applicationData.experience,
        resume: latestResumeUrl,
        coverLetter: null, // Cover letter removed
        customQuestionAnswers: applicationData.customQuestionAnswers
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
          phone: '',
          experience: '',
          customQuestionAnswers: {}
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
      <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto scrollbar-hide">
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

          {/* Custom Questions */}
          {(() => {
            // Debug: Log what we have for rendering
            console.log('=== Rendering Custom Questions ===')
            console.log('jobDetails exists?', !!jobDetails)
            console.log('jobDetails.customQuestions exists?', !!jobDetails?.customQuestions)
            console.log('jobDetails.customQuestions:', jobDetails?.customQuestions)
            console.log('Is array?', Array.isArray(jobDetails?.customQuestions))
            console.log('Length:', jobDetails?.customQuestions?.length)
            
            const validQuestions = jobDetails?.customQuestions && Array.isArray(jobDetails.customQuestions) 
              ? jobDetails.customQuestions.filter((q: any) => q && q.questionId && q.question && q.question.trim() !== '')
              : []
            
            console.log('Valid questions count:', validQuestions.length)
            console.log('Valid questions:', validQuestions)
            
            if (validQuestions.length > 0) {
              return (
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Additional Questions ({validQuestions.length})
                  </h4>
                  {validQuestions.map((question: any) => (
                  <div key={question.questionId}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {question.question}
                      {question.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {question.type === 'textarea' ? (
                      <textarea
                        value={applicationData.customQuestionAnswers[question.questionId] || ''}
                        onChange={(e) => setApplicationData(prev => ({
                          ...prev,
                          customQuestionAnswers: {
                            ...prev.customQuestionAnswers,
                            [question.questionId]: e.target.value
                          }
                        }))}
                        rows={4}
                        required={question.required}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                        placeholder="Enter your answer..."
                      />
                    ) : question.type === 'number' ? (
                      <input
                        type="number"
                        value={applicationData.customQuestionAnswers[question.questionId] || ''}
                        onChange={(e) => setApplicationData(prev => ({
                          ...prev,
                          customQuestionAnswers: {
                            ...prev.customQuestionAnswers,
                            [question.questionId]: e.target.value
                          }
                        }))}
                        required={question.required}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder="Enter a number..."
                      />
                    ) : (
                      <input
                        type="text"
                        value={applicationData.customQuestionAnswers[question.questionId] || ''}
                        onChange={(e) => setApplicationData(prev => ({
                          ...prev,
                          customQuestionAnswers: {
                            ...prev.customQuestionAnswers,
                            [question.questionId]: e.target.value
                          }
                        }))}
                        required={question.required}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder="Enter your answer..."
                      />
                    )}
                  </div>
                  ))}
                </div>
              )
            } else if (jobDetails) {
              return (
                <div className="text-sm text-gray-500 dark:text-gray-400 italic">
                  No additional questions for this job.
                </div>
              )
            }
            return null
          })()}

          {/* Resume Info - Auto-filled from profile */}
          {user?.resumes && user.resumes.length > 0 && (() => {
            // Sort resumes by uploadedAt date (newest first) and get the latest
            const sortedResumes = [...user.resumes].sort((a: any, b: any) => {
              const dateA = new Date(a.uploadedAt || 0).getTime()
              const dateB = new Date(b.uploadedAt || 0).getTime()
              return dateB - dateA
            })
            const latestResume = sortedResumes[0]
            
            return (
              <div className="bg-primary/5 dark:bg-primary/10 rounded-lg p-4 border border-primary/20">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Resume will be submitted automatically
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Using your latest resume: {latestResume.fileName || 'Resume'} (uploaded {new Date(latestResume.uploadedAt).toLocaleDateString()})
                    </p>
                  </div>
                </div>
              </div>
            )
          })()}

          {(!user?.resumes || user.resumes.length === 0) && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                    No resume found in your profile
                  </p>
                  <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                    Please upload a resume in your profile before applying to jobs.
                  </p>
                </div>
              </div>
            </div>
          )}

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
              disabled={isSubmitting || hasApplied || !user?.resumes || user.resumes.length === 0}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-colors font-medium ${
                hasApplied || !user?.resumes || user.resumes.length === 0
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
