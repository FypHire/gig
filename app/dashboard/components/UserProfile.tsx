'use client'

import React, { useState } from 'react'

export default function UserProfile() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    skills: [] as string[],
    resumeUrl: '',
    preferences: {
      jobType: [] as string[],
      location: ''
    }
  })

  const [newSkill, setNewSkill] = useState('')
  const [newJobType, setNewJobType] = useState('')

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']
  const commonSkills = ['React', 'Node.js', 'TypeScript', 'Python', 'JavaScript', 'CSS', 'HTML', 'MongoDB', 'AWS', 'Docker']

  const addSkill = () => {
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile({
        ...profile,
        skills: [...profile.skills, newSkill.trim()]
      })
      setNewSkill('')
    }
  }

  const removeSkill = (skill: string) => {
    setProfile({
      ...profile,
      skills: profile.skills.filter(s => s !== skill)
    })
  }

  const addJobType = () => {
    if (newJobType && !profile.preferences.jobType.includes(newJobType)) {
      setProfile({
        ...profile,
        preferences: {
          ...profile.preferences,
          jobType: [...profile.preferences.jobType, newJobType]
        }
      })
      setNewJobType('')
    }
  }

  const removeJobType = (jobType: string) => {
    setProfile({
      ...profile,
      preferences: {
        ...profile.preferences,
        jobType: profile.preferences.jobType.filter(j => j !== jobType)
      }
    })
  }

  const handleSave = () => {
    // TODO: Save to API
    console.log('Saving profile:', profile)
    alert('Profile saved successfully!')
  }

  return (
    <div className="w-full">
      <div className="surface-card p-4 sm:p-6">
        <h2 className="text-xl sm:text-2xl font-bold text-text-primary-light dark:text-text-primary-dark mb-6">My Profile</h2>
        
        <div className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="input-field"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="input-field"
                  placeholder="Enter your email"
                />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Skills</h3>
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="flex-1 input-field"
                  placeholder="Add a skill"
                  onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                />
                <button onClick={addSkill} className="btn-primary">
                  Add
                </button>
              </div>
              
              {/* Common Skills */}
              <div>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-2">Quick add:</p>
                <div className="flex flex-wrap gap-2">
                  {commonSkills.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => {
                        if (!profile.skills.includes(skill)) {
                          setProfile({
                            ...profile,
                            skills: [...profile.skills, skill]
                          })
                        }
                      }}
                      disabled={profile.skills.includes(skill)}
                      className="text-xs px-2 py-1 bg-background-light dark:bg-background-dark text-text-primary-light dark:text-text-primary-dark rounded hover:bg-surface-light dark:hover:bg-surface-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                      + {skill}
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Skills */}
              <div>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-2">Your skills:</p>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="bg-primary/10 text-primary text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1"
                    >
                      {skill}
                      <button
                        onClick={() => removeSkill(skill)}
                        className="text-primary hover:text-primary-hover transition-colors duration-200"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Job Preferences */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Job Preferences</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Preferred Job Types
                </label>
                <div className="flex gap-2 mb-2">
                  <select
                    value={newJobType}
                    onChange={(e) => setNewJobType(e.target.value)}
                    className="flex-1 input-field"
                  >
                    <option value="">Select job type</option>
                    {jobTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <button onClick={addJobType} className="btn-primary">
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.preferences.jobType.map((type) => (
                    <span
                      key={type}
                      className="bg-accent/10 text-accent text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1"
                    >
                      {type}
                      <button
                        onClick={() => removeJobType(type)}
                        className="text-accent hover:text-accent/80 transition-colors duration-200"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                  Preferred Location
                </label>
                <input
                  type="text"
                  value={profile.preferences.location}
                  onChange={(e) => setProfile({
                    ...profile,
                    preferences: { ...profile.preferences, location: e.target.value }
                  })}
                  className="input-field"
                  placeholder="e.g., Remote, San Francisco, New York"
                />
              </div>
            </div>
          </div>

          {/* Resume Upload */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Resume</h3>
            <div className="border-2 border-dashed border-border-light dark:border-border-dark rounded-lg p-6 text-center hover:border-primary transition-colors duration-200">
              <div className="text-text-secondary-light dark:text-text-secondary-dark mb-2">
                📄 Upload your resume (PDF, DOC, DOCX)
              </div>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                id="resume-upload"
              />
              <label
                htmlFor="resume-upload"
                className="btn-secondary cursor-pointer"
              >
                Choose File
              </label>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button onClick={handleSave} className="btn-primary">
              Save Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
