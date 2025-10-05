'use client'

import React, { useState } from 'react'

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
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Post a Job</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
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

          {/* Job Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Description</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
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
                <p className="text-xs text-gray-500 mt-1">
                  Keep it concise and engaging (like a tweet)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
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

          {/* Required Skills */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Required Skills</h3>
            <div className="space-y-4">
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
                <p className="text-sm text-gray-600 mb-2">Quick add:</p>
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
                      className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      + {skill}
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Skills */}
              <div>
                <p className="text-sm text-gray-600 mb-2">Required skills:</p>
                <div className="flex flex-wrap gap-2">
                  {job.skillsRequired.map((skill) => (
                    <span
                      key={skill}
                      className="bg-primary-100 text-primary-800 text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Hashtags */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Hashtags</h3>
            <div className="space-y-4">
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
                <p className="text-sm text-gray-600 mb-2">Quick add:</p>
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
                      className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      + {hashtag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Hashtags */}
              <div>
                <p className="text-sm text-gray-600 mb-2">Hashtags:</p>
                <div className="flex flex-wrap gap-2">
                  {job.hashtags.map((hashtag) => (
                    <span
                      key={hashtag}
                      className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1"
                    >
                      {hashtag}
                      <button
                        type="button"
                        onClick={() => removeHashtag(hashtag)}
                        className="text-green-600 hover:text-green-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Posting Job...
                </div>
              ) : (
                'Post Job'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
