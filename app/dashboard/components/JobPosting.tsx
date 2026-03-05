'use client'

import React, { useState } from 'react'
import { Briefcase, FileText, Users, Hash, AlertCircle, CheckCircle, Plus, X, Calendar, MessageSquare } from 'lucide-react'
import { useUserStore as useUser } from '../../stores/userStore'
import { JobPost } from '../../types/user'
import { useModalStore as useModal } from '../../stores/modalStore'
import { useToast } from '../../components/Toaster'

export default function JobPosting() {
  const { user, isProfessional, professionalDetails } = useUser()
  const { showSuccess, showError, showInfo } = useModal()
  const { addToast } = useToast()
  const [job, setJob] = useState({
    title: '',
    type: 'Full-time' as 'Full-time' | 'Internship' | 'Freelance' | 'Contract',
    location: '',
    shortDescription: '',
    description: '',
    skillsRequired: [] as string[],
    salary: '',
    hashtags: [] as string[],
    interviewRounds: 0,
    roundDetails: [] as Array<{ roundNumber: number; roundName: string; description?: string }>,
    customQuestions: [] as Array<{ questionId: string; question: string; required: boolean; type: 'text' | 'textarea' | 'number' }>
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

  const handleInterviewRoundsChange = (rounds: number) => {
    const numRounds = Math.max(0, Math.min(10, rounds))
    const newRoundDetails = []
    
    for (let i = 1; i <= numRounds; i++) {
      const existingRound = job.roundDetails.find(r => r.roundNumber === i)
      newRoundDetails.push({
        roundNumber: i,
        roundName: existingRound?.roundName || `Round ${i}`,
        description: existingRound?.description || ''
      })
    }
    
    setJob({
      ...job,
      interviewRounds: numRounds,
      roundDetails: newRoundDetails
    })
  }

  const updateRoundDetail = (roundNumber: number, field: 'roundName' | 'description', value: string) => {
    setJob({
      ...job,
      roundDetails: job.roundDetails.map(round =>
        round.roundNumber === roundNumber ? { ...round, [field]: value } : round
      )
    })
  }

  const addCustomQuestion = () => {
    const newQuestion = {
      questionId: `q_${Date.now()}`,
      question: '',
      required: false,
      type: 'text' as 'text' | 'textarea' | 'number'
    }
    setJob({
      ...job,
      customQuestions: [...job.customQuestions, newQuestion]
    })
  }

  const updateCustomQuestion = (questionId: string, field: string, value: any) => {
    setJob({
      ...job,
      customQuestions: job.customQuestions.map(q =>
        q.questionId === questionId ? { ...q, [field]: value } : q
      )
    })
  }

  const removeCustomQuestion = (questionId: string) => {
    setJob({
      ...job,
      customQuestions: job.customQuestions.filter(q => q.questionId !== questionId)
    })
  }

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    if (!job.title.trim()) {
      newErrors.title = 'Job title is required'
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
      // Get company name from professional details
      const companyName = professionalDetails?.companyName || 'Unknown Company'
      
      // Create job post object matching our schema
      const jobPost = {
        postedBy: user._id,
        title: job.title,
        company: companyName,
        shortDescription: job.shortDescription,
        detailedDescription: job.description,
        jobType: job.type,
        tags: job.hashtags,
        salary: job.salary || undefined,
        location: job.location || undefined,
        skillsRequired: job.skillsRequired,
        interviewRounds: job.interviewRounds || 0,
        roundDetails: job.roundDetails || [],
        customQuestions: (job.customQuestions || []).filter(q => q && q.questionId && q.question && q.question.trim() !== '') || []
      }
      
      // Debug: Log what we're sending
      console.log('=== Sending Job Post to API ===')
      console.log('Interview rounds:', jobPost.interviewRounds)
      console.log('Round details:', JSON.stringify(jobPost.roundDetails, null, 2))
      console.log('Custom questions:', JSON.stringify(jobPost.customQuestions, null, 2))
      console.log('Full job post object:', JSON.stringify(jobPost, null, 2))
      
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
        type: 'Full-time',
        location: '',
        shortDescription: '',
        description: '',
        skillsRequired: [],
        salary: '',
        hashtags: [],
        interviewRounds: 0,
        roundDetails: [],
        customQuestions: []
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
          
          {/* Company Name Display */}
          {professionalDetails && (
            <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Briefcase size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">Posting as</p>
                  <p className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark">
                    {professionalDetails.companyName}
                  </p>
                </div>
              </div>
            </div>
          )}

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

        {/* Interview Rounds Section */}
        <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl shadow-xl border border-border-light/20 dark:border-border-dark/20 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Calendar size={20} className="text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Interview Process</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Number of Interview Rounds
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={job.interviewRounds}
                  onChange={(e) => handleInterviewRoundsChange(parseInt(e.target.value) || 0)}
                  className="w-24 px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark"
                />
                <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                  {job.interviewRounds === 0 ? 'No interview rounds' : `${job.interviewRounds} round${job.interviewRounds > 1 ? 's' : ''}`}
                </span>
              </div>
            </div>

            {job.interviewRounds > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">Round Details</h3>
                {job.roundDetails.map((round) => (
                  <div key={round.roundNumber} className="p-4 bg-background-light dark:bg-background-dark rounded-xl border border-border-light/50 dark:border-border-dark/50">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold text-sm">
                        {round.roundNumber}
                      </div>
                      <input
                        type="text"
                        value={round.roundName}
                        onChange={(e) => updateRoundDetail(round.roundNumber, 'roundName', e.target.value)}
                        className="flex-1 px-4 py-2 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark"
                        placeholder={`Round ${round.roundNumber} name (e.g., Technical Interview, HR Round)`}
                      />
                    </div>
                    <textarea
                      value={round.description || ''}
                      onChange={(e) => updateRoundDetail(round.roundNumber, 'description', e.target.value)}
                      className="w-full px-4 py-2 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark resize-none"
                      rows={2}
                      placeholder="Optional: Add description for this round"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Custom Questions Section */}
        <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl shadow-xl border border-border-light/20 dark:border-border-dark/20 p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/10 rounded-lg">
                <MessageSquare size={20} className="text-accent" />
              </div>
              <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Custom Application Questions</h2>
            </div>
            <button
              type="button"
              onClick={addCustomQuestion}
              className="px-4 py-2 bg-accent text-black rounded-lg hover:bg-accent/90 transition-colors text-sm font-medium flex items-center gap-2"
            >
              <Plus size={16} />
              Add Question
            </button>
          </div>

          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-6">
            Add custom questions that applicants must answer when applying for this job.
          </p>

          {job.customQuestions.length === 0 ? (
            <div className="text-center py-8 text-text_secondary-light dark:text-text_secondary-dark">
              <MessageSquare size={48} className="mx-auto mb-3 opacity-50" />
              <p>No custom questions added yet. Click "Add Question" to get started.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {job.customQuestions.map((question, index) => (
                <div key={question.questionId} className="p-4 bg-background-light dark:bg-background-dark rounded-xl border border-border-light/50 dark:border-border-dark/50">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium text-text_secondary-light dark:text-text_secondary-dark">
                          Question {index + 1}
                        </span>
                        <label className="flex items-center gap-2 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          <input
                            type="checkbox"
                            checked={question.required}
                            onChange={(e) => updateCustomQuestion(question.questionId, 'required', e.target.checked)}
                            className="w-4 h-4 rounded border-border-light dark:border-border-dark focus:ring-2 focus:ring-primary"
                          />
                          Required
                        </label>
                      </div>
                      <input
                        type="text"
                        value={question.question}
                        onChange={(e) => updateCustomQuestion(question.questionId, 'question', e.target.value)}
                        className="w-full px-4 py-2 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark mb-2"
                        placeholder="Enter your question here..."
                      />
                      <select
                        value={question.type}
                        onChange={(e) => updateCustomQuestion(question.questionId, 'type', e.target.value)}
                        className="w-full px-4 py-2 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark"
                      >
                        <option value="text">Short Text</option>
                        <option value="textarea">Long Text</option>
                        <option value="number">Number</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCustomQuestion(question.questionId)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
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
