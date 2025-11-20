'use client'

import React, { useState, useEffect } from 'react'
import { X, Save, Loader2, Briefcase, FileText, Users, Hash, Edit, Calendar, MessageSquare, Plus } from 'lucide-react'
import { JobPost } from '../../types/user'

interface EditJobModalProps {
  job: JobPost | null
  isOpen: boolean
  onClose: () => void
  onSave: (updatedJob: JobPost) => void
}

export default function EditJobModal({ job, isOpen, onClose, onSave }: EditJobModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    type: 'Full-time' as 'Full-time' | 'Internship' | 'Freelance' | 'Contract',
    location: '',
    shortDescription: '',
    description: '',
    skillsRequired: [] as string[],
    salary: '',
    hashtags: [] as string[],
    isActive: true,
    interviewRounds: 0,
    roundDetails: [] as Array<{ roundNumber: number; roundName: string; description?: string }>,
    customQuestions: [] as Array<{ questionId: string; question: string; required: boolean; type: 'text' | 'textarea' | 'number' }>
  })

  const [newSkill, setNewSkill] = useState('')
  const [newHashtag, setNewHashtag] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Populate form when job changes
  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title || '',
        company: job.company || '',
        type: job.jobType || 'Full-time',
        location: job.location || '',
        shortDescription: job.shortDescription || '',
        description: job.detailedDescription || '',
        skillsRequired: job.skillsRequired || [],
        salary: job.salary || '',
        hashtags: job.tags || [],
        isActive: job.isActive,
        interviewRounds: (job as any).interviewRounds || 0,
        roundDetails: (job as any).roundDetails || [],
        customQuestions: (job as any).customQuestions || []
      })
    }
  }, [job])

  const jobTypes = ['Full-time', 'Internship', 'Freelance', 'Contract']
  const commonSkills = ['React', 'Node.js', 'TypeScript', 'Python', 'JavaScript', 'CSS', 'HTML', 'MongoDB', 'AWS', 'Docker']
  const commonHashtags = ['#remote', '#startup', '#tech', '#developer', '#frontend', '#backend', '#fullstack', '#internship', '#freelance']

  const addSkill = () => {
    if (newSkill.trim() && !formData.skillsRequired.includes(newSkill.trim())) {
      setFormData({
        ...formData,
        skillsRequired: [...formData.skillsRequired, newSkill.trim()]
      })
      setNewSkill('')
    }
  }

  const removeSkill = (skill: string) => {
    setFormData({
      ...formData,
      skillsRequired: formData.skillsRequired.filter(s => s !== skill)
    })
  }

  const addHashtag = () => {
    if (newHashtag.trim() && !formData.hashtags.includes(newHashtag.trim())) {
      setFormData({
        ...formData,
        hashtags: [...formData.hashtags, newHashtag.trim()]
      })
      setNewHashtag('')
    }
  }

  const removeHashtag = (hashtag: string) => {
    setFormData({
      ...formData,
      hashtags: formData.hashtags.filter(h => h !== hashtag)
    })
  }

  const handleInterviewRoundsChange = (rounds: number) => {
    const numRounds = Math.max(0, Math.min(10, rounds))
    const newRoundDetails = []
    
    for (let i = 1; i <= numRounds; i++) {
      const existingRound = formData.roundDetails.find(r => r.roundNumber === i)
      newRoundDetails.push({
        roundNumber: i,
        roundName: existingRound?.roundName || `Round ${i}`,
        description: existingRound?.description || ''
      })
    }
    
    setFormData({
      ...formData,
      interviewRounds: numRounds,
      roundDetails: newRoundDetails
    })
  }

  const updateRoundDetail = (roundNumber: number, field: 'roundName' | 'description', value: string) => {
    setFormData({
      ...formData,
      roundDetails: formData.roundDetails.map(round =>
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
    setFormData({
      ...formData,
      customQuestions: [...formData.customQuestions, newQuestion]
    })
  }

  const updateCustomQuestion = (questionId: string, field: string, value: any) => {
    setFormData({
      ...formData,
      customQuestions: formData.customQuestions.map(q =>
        q.questionId === questionId ? { ...q, [field]: value } : q
      )
    })
  }

  const removeCustomQuestion = (questionId: string) => {
    setFormData({
      ...formData,
      customQuestions: formData.customQuestions.filter(q => q.questionId !== questionId)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!job) return

    setIsSubmitting(true)
    
    try {
      const response = await fetch(`/api/jobs/${job._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title,
          company: formData.company,
          shortDescription: formData.shortDescription,
          detailedDescription: formData.description,
          jobType: formData.type,
          tags: formData.hashtags,
          salary: formData.salary || undefined,
          location: formData.location || undefined,
          skillsRequired: formData.skillsRequired,
          isActive: formData.isActive,
          interviewRounds: formData.interviewRounds,
          roundDetails: formData.roundDetails,
          customQuestions: formData.customQuestions
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to update job')
      }
      
      const result = await response.json()
      onSave(result.job)
      onClose()
    } catch (error) {
      console.error('Error updating job:', error)
      alert('Failed to update job. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen || !job) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl border border-border-light/50 dark:border-border-dark/50 w-full max-w-5xl max-h-[90vh] overflow-y-auto scrollbar-hide animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light/50 dark:border-border-dark/50 bg-gradient-to-r from-primary/5 to-accent/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl">
              <Edit size={24} className="text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                Edit Job Posting
              </h2>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Update your job details and requirements
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-xl transition-all duration-200 hover:scale-105"
          >
            <X size={24} className="text-text_secondary-light dark:text-text_secondary-dark" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Basic Info */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Briefcase size={20} className="text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">Basic Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Job Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark hover:border-primary/50"
                placeholder="e.g., Senior React Developer"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Company Name *
              </label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark"
                placeholder="e.g., TechCorp Inc"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Job Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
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
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark"
                placeholder="e.g., Remote, San Francisco"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Salary (Optional)
              </label>
              <input
                type="text"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark"
                placeholder="e.g., $80k - $120k"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Status
              </label>
              <select
                value={formData.isActive ? 'active' : 'inactive'}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'active' })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          </div>

          {/* Descriptions */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-accent/10 rounded-lg">
                <FileText size={20} className="text-accent" />
              </div>
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">Job Description</h3>
            </div>
            <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Short Description (for feed) *
              </label>
              <textarea
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark resize-none"
                rows={3}
                placeholder="Brief, engaging description for the feed..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Full Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark resize-none scrollbar-hide"
                rows={6}
                placeholder="Detailed job description, requirements, responsibilities..."
                required
              />
            </div>
          </div>
          </div>

          {/* Skills & Tags */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users size={20} className="text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">Skills & Tags</h3>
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
                        if (!formData.skillsRequired.includes(skill)) {
                          setFormData({ ...formData, skillsRequired: [...formData.skillsRequired, skill] })
                        }
                      }}
                      disabled={formData.skillsRequired.includes(skill)}
                      className="text-xs px-3 py-1.5 bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark rounded-lg border border-border-light dark:border-border-dark hover:bg-primary/10 hover:border-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      +{skill}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {formData.skillsRequired.map((skill) => (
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
                        if (!formData.hashtags.includes(hashtag)) {
                          setFormData({ ...formData, hashtags: [...formData.hashtags, hashtag] })
                        }
                      }}
                      disabled={formData.hashtags.includes(hashtag)}
                      className="text-xs px-3 py-1.5 bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark rounded-lg border border-border-light dark:border-border-dark hover:bg-accent/10 hover:border-accent/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      +{hashtag}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {formData.hashtags.map((hashtag) => (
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
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar size={20} className="text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">Interview Process</h3>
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
                    value={formData.interviewRounds}
                    onChange={(e) => handleInterviewRoundsChange(parseInt(e.target.value) || 0)}
                    className="w-24 px-4 py-3 text-sm bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-text_primary-light dark:text-text_primary-dark"
                  />
                  <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                    {formData.interviewRounds === 0 ? 'No interview rounds' : `${formData.interviewRounds} round${formData.interviewRounds > 1 ? 's' : ''}`}
                  </span>
                </div>
              </div>

              {formData.interviewRounds > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">Round Details</h4>
                  {formData.roundDetails.map((round) => (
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
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <MessageSquare size={20} className="text-accent" />
                </div>
                <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">Custom Application Questions</h3>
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

            {formData.customQuestions.length === 0 ? (
              <div className="text-center py-8 text-text_secondary-light dark:text-text_secondary-dark">
                <MessageSquare size={48} className="mx-auto mb-3 opacity-50" />
                <p>No custom questions added yet. Click "Add Question" to get started.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.customQuestions.map((question, index) => (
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

          {/* Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t border-border-light/50 dark:border-border-dark/50 bg-gradient-to-r from-background-light/30 to-surface-light/20 dark:from-background-dark/30 dark:to-surface-dark/20 -mx-6 px-6 py-6 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3 bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark rounded-xl hover:bg-surface-light dark:hover:bg-surface-dark transition-all duration-200 font-medium border border-border-light dark:border-border-dark hover:scale-105 hover:shadow-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-105 disabled:hover:scale-100"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Update Job
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
