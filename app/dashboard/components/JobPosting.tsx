'use client'

import React, { useState } from 'react'
import { Briefcase, FileText, Users, Hash, AlertCircle, CheckCircle } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'
import { JobPost } from '../../types/user'
import { useModal } from '../../contexts/ModalContext'
import { useToast } from '../../components/Toaster'

export default function JobPosting() {
  const { user, isProfessional, professionalDetails } = useUser()
  const { showSuccess, showError, showInfo } = useModal()
  const { addToast } = useToast()
  const [job, setJob] = useState({
    title: '',
    company: '',
    type: 'Full-time' as 'Full-time' | 'Internship' | 'Freelance' | 'Contract',
    location: '',
    shortDescription: '',
    description: '',
    skillsRequired: [] as string[],
    salary: '',
    hashtags: [] as string[]
  })

  const [newSkill, setNewSkill] = useState('')
  const [newHashtag, setNewHashtag] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<{[key: string]: string}>({})

  // If user is not professional, show upgrade prompt
  if (!isProfessional) {
    return (
      <div className="max-w-7xl mx-auto p-3 sm:p-4 md:p-6">
        <div className="bg-background-light dark:bg-background-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-warning/10 rounded-full">
              <AlertCircle size={48} className="text-warning" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
            Professional Account Required
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6 max-w-md mx-auto">
            You need a verified professional account to post jobs. Switch to a professional account to start posting opportunities and managing applicants.
          </p>
          <button 
            onClick={() => {
              // This will trigger the verification page
              const event = new CustomEvent('openProfessionalVerification')
              window.dispatchEvent(event)
            }}
            className="px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium flex items-center gap-2 mx-auto"
          >
            <CheckCircle size={20} />
            Switch to Professional Account
          </button>
        </div>
      </div>
    )
  }

  const jobTypes = ['Full-time', 'Internship', 'Freelance', 'Contract']
  const commonSkills = ['React', 'Node.js', 'TypeScript', 'Python', 'JavaScript', 'CSS', 'HTML', 'MongoDB', 'AWS', 'Docker']
  const commonHashtags = ['#remote', '#startup', '#tech', '#developer', '#frontend', '#backend', '#fullstack', '#internship', '#freelance']

  const addSkill = () => {
    if (newSkill.trim() && !job.skillsRequired.includes(newSkill.trim())) {
      setJob({
        ...job,
        skillsRequired: [...job.skillsRequired, newSkill.trim()]
      })
      setNewSkill('')
    }
  }

  const removeSkill = (skill: string) => {
    setJob({
      ...job,
      skillsRequired: job.skillsRequired.filter(s => s !== skill)
    })
  }

  const addHashtag = () => {
    if (newHashtag.trim() && !job.hashtags.includes(newHashtag.trim())) {
      setJob({
        ...job,
        hashtags: [...job.hashtags, newHashtag.trim()]
      })
      setNewHashtag('')
    }
  }

  const removeHashtag = (hashtag: string) => {
    setJob({
      ...job,
      hashtags: job.hashtags.filter(h => h !== hashtag)
    })
  }

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    if (!job.title.trim()) {
      newErrors.title = 'Job title is required'
    }
    
    if (!job.company.trim()) {
      newErrors.company = 'Company name is required'
    }
    
    if (!job.location.trim()) {
      newErrors.location = 'Location is required'
    }
    
    if (!job.shortDescription.trim()) {
      newErrors.shortDescription = 'Short description is required'
    } else if (job.shortDescription.length > 200) {
      newErrors.shortDescription = `Short description must be 200 characters or less (currently ${job.shortDescription.length})`
    }
    
    if (!job.description.trim()) {
      newErrors.description = 'Full description is required'
    } else if (job.description.length > 2000) {
      newErrors.description = `Full description must be 2000 characters or less (currently ${job.description.length})`
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      showInfo('Please log in to post jobs')
      addToast({
        type: 'info',
        title: 'Login Required',
        message: 'You need to be logged in to post jobs.'
      })
      return
    }
    
    // Validate form before submission
    if (!validateForm()) {
      showError('Please fix the errors below before submitting')
      addToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please check the form for errors and try again.'
      })
      return
    }
    
    setIsSubmitting(true)
    
    try {
      // Create job post object matching our schema
      const jobPost = {
        postedBy: user._id,
        title: job.title,
        company: job.company,
        shortDescription: job.shortDescription,
        detailedDescription: job.description,
        jobType: job.type,
        tags: job.hashtags,
        salary: job.salary || undefined,
        location: job.location || undefined,
        skillsRequired: job.skillsRequired
      }
      
      // Use real API call
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobPost)
      })
      
      if (!response.ok) {
        throw new Error('Failed to post job')
      }
      
      const result = await response.json()
      console.log('Job posted successfully:', result)
      
      // Trigger a custom event to refresh the job feed
      const refreshEvent = new CustomEvent('jobPosted')
      window.dispatchEvent(refreshEvent)
      
      showSuccess('Job posted successfully! It will appear in the feed shortly.')
      addToast({
        type: 'success',
        title: 'Job Posted',
        message: 'Your job posting has been created successfully and will appear in the feed shortly.'
      })
      setIsSubmitting(false)
      
      // Reset form
      setJob({
        title: '',
        company: '',
        type: 'Full-time',
        location: '',
        shortDescription: '',
        description: '',
        skillsRequired: [],
        salary: '',
        hashtags: []
      })
    } catch (error) {
      console.error('Error posting job:', error)
      
      // Enhanced error handling with specific error messages
      let errorMessage = 'Failed to post job. Please try again.'
      
      if (error instanceof Error) {
        if (error.message.includes('shortDescription')) {
          errorMessage = 'Short description is too long. Please keep it under 200 characters.'
        } else if (error.message.includes('detailedDescription')) {
          errorMessage = 'Full description is too long. Please keep it under 2000 characters.'
        } else if (error.message.includes('validation')) {
          errorMessage = 'Please check all required fields and try again.'
        }
      }
      
      showError(errorMessage)
      addToast({
        type: 'error',
        title: 'Posting Failed',
        message: errorMessage
      })
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      {/* Enhanced Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-gradient-to-br from-primary/10 to-primary/20 rounded-2xl border border-primary/20">
              <Briefcase size={28} className="text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">Post Job</h1>
              {professionalDetails && (
                <p className="text-text_secondary-light dark:text-text_secondary-dark mt-1">
                  {professionalDetails.designation} at {professionalDetails.companyName}
                </p>
              )}
            </div>
          </div>
          {professionalDetails && (
            <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 rounded-full border border-green-500/20">
              <CheckCircle size={16} className="text-green-500" />
              <span className="text-sm font-medium text-green-500">Verified</span>
            </div>
          )}
        </div>
      </div>
        
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Enhanced Job Form */}
        <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl shadow-xl border border-border-light/20 dark:border-border-dark/20 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileText size={20} className="text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Job Details</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Job Title *
              </label>
              <input
                type="text"
                value={job.title}
                onChange={(e) => setJob({ ...job, title: e.target.value })}
                className={`w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark ${
                  errors.title ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-border-light dark:border-border-dark'
                }`}
                placeholder="e.g., Senior React Developer"
                required
              />
              {errors.title && (
                <p className="text-red-500 text-xs mt-1">{errors.title}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Company Name *
              </label>
              <input
                type="text"
                value={job.company}
                onChange={(e) => setJob({ ...job, company: e.target.value })}
                className={`w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark ${
                  errors.company ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-border-light dark:border-border-dark'
                }`}
                placeholder="e.g., TechCorp Inc"
                required
              />
              {errors.company && (
                <p className="text-red-500 text-xs mt-1">{errors.company}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Job Type *
              </label>
              <select
                value={job.type}
                onChange={(e) => setJob({ ...job, type: e.target.value as 'Full-time' | 'Internship' | 'Freelance' | 'Contract' })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark"
                required
              >
                {jobTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Location *
              </label>
              <input
                type="text"
                value={job.location}
                onChange={(e) => setJob({ ...job, location: e.target.value })}
                className={`w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark ${
                  errors.location ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-border-light dark:border-border-dark'
                }`}
                placeholder="e.g., Remote, San Francisco"
                required
              />
              {errors.location && (
                <p className="text-red-500 text-xs mt-1">{errors.location}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Salary (Optional)
              </label>
              <input
                type="text"
                value={job.salary}
                onChange={(e) => setJob({ ...job, salary: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark"
                placeholder="e.g., $80k - $120k"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Short Description (for feed) *
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark ml-2">
                  ({job.shortDescription.length}/200 characters)
                </span>
              </label>
              <textarea
                value={job.shortDescription}
                onChange={(e) => setJob({ ...job, shortDescription: e.target.value })}
                className={`w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark resize-none scrollbar-hide ${
                  errors.shortDescription ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-border-light dark:border-border-dark'
                }`}
                rows={3}
                placeholder="Brief, engaging description for the feed..."
                required
              />
              {errors.shortDescription && (
                <p className="text-red-500 text-xs mt-1">{errors.shortDescription}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Full Description *
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark ml-2">
                  ({job.description.length}/2000 characters)
                </span>
              </label>
              <textarea
                value={job.description}
                onChange={(e) => setJob({ ...job, description: e.target.value })}
                className={`w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark resize-none scrollbar-hide ${
                  errors.description ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-border-light dark:border-border-dark'
                }`}
                rows={6}
                placeholder="Detailed job description, requirements, responsibilities..."
                required
              />
              {errors.description && (
                <p className="text-red-500 text-xs mt-1">{errors.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Enhanced Skills & Tags */}
        <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl shadow-xl border border-border-light/20 dark:border-border-dark/20 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-accent/10 rounded-lg">
              <Users size={20} className="text-accent" />
            </div>
            <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Skills & Tags</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Skills */}
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-3">
                Required Skills
              </label>
              <div className="flex gap-3 mb-4">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="flex-1 px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark"
                  placeholder="Add skill"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                />
                <button type="button" onClick={addSkill} className="px-6 py-3 bg-primary text-black text-sm font-medium rounded-xl hover:bg-primary/90 transition-all shadow-sm">
                  Add
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">Quick add:</p>
                <div className="flex flex-wrap gap-2">
                  {commonSkills.slice(0, 6).map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => {
                        if (!job.skillsRequired.includes(skill)) {
                          setJob({ ...job, skillsRequired: [...job.skillsRequired, skill] })
                        }
                      }}
                      disabled={job.skillsRequired.includes(skill)}
                      className="text-xs px-3 py-1.5 bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark rounded-lg border border-border-light dark:border-border-dark hover:bg-primary/10 hover:border-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      +{skill}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {job.skillsRequired.map((skill) => (
                  <span key={skill} className="bg-gradient-to-r from-primary/10 to-primary/20 text-primary text-sm px-3 py-1.5 rounded-full flex items-center gap-2 border border-primary/20">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-primary/70 text-lg leading-none">×</button>
                  </span>
                ))}
              </div>
            </div>

            {/* Hashtags */}
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-3">
                Hashtags
              </label>
              <div className="flex gap-3 mb-4">
                <input
                  type="text"
                  value={newHashtag}
                  onChange={(e) => setNewHashtag(e.target.value)}
                  className="flex-1 px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark"
                  placeholder="Add hashtag"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHashtag())}
                />
                <button type="button" onClick={addHashtag} className="px-6 py-3 bg-accent text-black text-sm font-medium rounded-xl hover:bg-accent/90 transition-all shadow-sm">
                  Add
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">Quick add:</p>
                <div className="flex flex-wrap gap-2">
                  {commonHashtags.slice(0, 6).map((hashtag) => (
                    <button
                      key={hashtag}
                      type="button"
                      onClick={() => {
                        if (!job.hashtags.includes(hashtag)) {
                          setJob({ ...job, hashtags: [...job.hashtags, hashtag] })
                        }
                      }}
                      disabled={job.hashtags.includes(hashtag)}
                      className="text-xs px-3 py-1.5 bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark rounded-lg border border-border-light dark:border-border-dark hover:bg-accent/10 hover:border-accent/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      +{hashtag}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {job.hashtags.map((hashtag) => (
                  <span key={hashtag} className="bg-gradient-to-r from-accent/10 to-accent/20 text-accent text-sm px-3 py-1.5 rounded-full flex items-center gap-2 border border-accent/20">
                    {hashtag}
                    <button type="button" onClick={() => removeHashtag(hashtag)} className="hover:text-accent/70 text-lg leading-none">×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-10 py-4 bg-gradient-to-r from-primary to-primary/90 text-black rounded-2xl hover:from-primary/90 hover:to-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold flex items-center gap-3 shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:transform-none"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-black/20 border-t-black"></div>
                Posting Job...
              </>
            ) : (
              <>
                <Briefcase size={20} />
                Post Job
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
