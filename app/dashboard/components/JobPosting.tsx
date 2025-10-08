'use client'

import React, { useState } from 'react'
import { Briefcase, FileText, Users, Hash } from 'lucide-react'

export default function JobPosting() {
  const [job, setJob] = useState({
    title: '',
    type: 'Full-time',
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

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']
  const commonSkills = ['React', 'Node.js', 'TypeScript', 'Python', 'JavaScript', 'CSS', 'HTML', 'MongoDB', 'AWS', 'Docker']
  const commonHashtags = ['#remote', '#startup', '#tech', '#developer', '#frontend', '#backend', '#fullstack']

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    console.log('Posting job:', job)
    alert('Job posted successfully!')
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
      hashtags: []
    })
  }

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-4 md:p-6">
      {/* Header Section */}
      <div className="mb-6 md:mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 md:p-3 bg-primary/10 rounded-xl">
            <Briefcase size={24} className="md:hidden text-primary" />
            <Briefcase size={28} className="hidden md:block text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">Post a New Job</h1>
            <p className="text-sm md:text-base text-text_secondary-light dark:text-text_secondary-dark">Create a compelling job posting to attract top talent</p>
          </div>
        </div>
      </div>
        
      <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
        {/* Job Details Section */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-4 md:p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Briefcase size={18} className="text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Job Details</h3>
          </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Job Title *
                </label>
                <input
                  type="text"
                  value={job.title}
                  onChange={(e) => setJob({ ...job, title: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Senior React Developer"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Job Type *
                </label>
                <select
                  value={job.type}
                  onChange={(e) => setJob({ ...job, type: e.target.value })}
                  className="input-field"
                  required
                >
                  {jobTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  value={job.location}
                  onChange={(e) => setJob({ ...job, location: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Remote, San Francisco, CA"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Salary (Optional)
                </label>
                <input
                  type="text"
                  value={job.salary}
                  onChange={(e) => setJob({ ...job, salary: e.target.value })}
                  className="input-field"
                  placeholder="e.g., $80,000 - $120,000"
                />
              </div>
            </div>
          </div>

        {/* Job Description Section */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-4 md:p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-accent/10 rounded-lg">
              <FileText size={18} className="text-accent" />
            </div>
            <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Job Description</h3>
          </div>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Short Description (for feed) *
                </label>
                <textarea
                  value={job.shortDescription}
                  onChange={(e) => setJob({ ...job, shortDescription: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Brief description that will appear in the job feed..."
                  required
                />
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
                  Keep it concise and engaging (like a tweet)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Full Description *
                </label>
                <textarea
                  value={job.description}
                  onChange={(e) => setJob({ ...job, description: e.target.value })}
                  className="input-field"
                  rows={6}
                  placeholder="Detailed job description, requirements, responsibilities..."
                  required
                />
              </div>
            </div>
          </div>

        {/* Required Skills Section */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-4 md:p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Users size={18} className="text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Required Skills</h3>
          </div>
            <div className="space-y-6">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="flex-1 input-field"
                  placeholder="Add a required skill"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                />
                <button type="button" onClick={addSkill} className="btn-primary">
                  Add
                </button>
              </div>
              
              {/* Common Skills */}
              <div>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-2">Quick add:</p>
                <div className="flex flex-wrap gap-2">
                  {commonSkills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => {
                        if (!job.skillsRequired.includes(skill)) {
                          setJob({
                            ...job,
                            skillsRequired: [...job.skillsRequired, skill]
                          })
                        }
                      }}
                      disabled={job.skillsRequired.includes(skill)}
                      className="text-xs px-3 py-1 bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark rounded-lg border border-border-light/50 dark:border-border-dark/50 hover:bg-accent/10 hover:border-accent/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      + {skill}
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Skills */}
              <div>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-2">Required skills:</p>
                <div className="flex flex-wrap gap-2">
                  {job.skillsRequired.map((skill) => (
                    <span
                      key={skill}
                      className="bg-primary/10 text-black text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1 border border-primary/20"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="text-black/70 hover:text-black transition-colors"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

        {/* Hashtags Section */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-4 md:p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Hash size={18} className="text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Hashtags</h3>
          </div>
            <div className="space-y-6">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newHashtag}
                  onChange={(e) => setNewHashtag(e.target.value)}
                  className="flex-1 input-field"
                  placeholder="Add a hashtag"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHashtag())}
                />
                <button type="button" onClick={addHashtag} className="btn-primary">
                  Add
                </button>
              </div>
              
              {/* Common Hashtags */}
              <div>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-2">Quick add:</p>
                <div className="flex flex-wrap gap-2">
                  {commonHashtags.map((hashtag) => (
                    <button
                      key={hashtag}
                      type="button"
                      onClick={() => {
                        if (!job.hashtags.includes(hashtag)) {
                          setJob({
                            ...job,
                            hashtags: [...job.hashtags, hashtag]
                          })
                        }
                      }}
                      disabled={job.hashtags.includes(hashtag)}
                      className="text-xs px-3 py-1 bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark rounded-lg border border-border-light/50 dark:border-border-dark/50 hover:bg-accent/10 hover:border-accent/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      + {hashtag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Hashtags */}
              <div>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-2">Hashtags:</p>
                <div className="flex flex-wrap gap-2">
                  {job.hashtags.map((hashtag) => (
                    <span
                      key={hashtag}
                      className="bg-primary/10 text-primary text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1 border border-primary/20"
                    >
                      {hashtag}
                      <button
                        type="button"
                        onClick={() => removeHashtag(hashtag)}
                        className="text-primary/70 hover:text-primary transition-colors"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

        {/* Submit Button Section */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-4 md:p-6">
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary-large disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black"></div>
                  Posting Job...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Briefcase size={16} />
                  Post Job
                </div>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
