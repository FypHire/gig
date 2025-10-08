'use client'

import React, { useState } from 'react'

export default function UserProfile() {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    profilePicture: '',
    skills: [] as string[],
    resumeUrl: '',
    preferences: {
      jobType: [] as string[],
      location: ''
    }
  })

  const [newSkill, setNewSkill] = useState('')
  const [newJobType, setNewJobType] = useState('')
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null)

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

  const handleProfilePictureChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file')
        return
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB')
        return
      }

      // Create preview URL
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setProfilePicPreview(result)
        setProfile({ ...profile, profilePicture: result })
      }
      reader.readAsDataURL(file)
    }
  }

  const removeProfilePicture = () => {
    setProfilePicPreview(null)
    setProfile({ ...profile, profilePicture: '' })
    // Reset file input
    const fileInput = document.getElementById('profile-pic-upload') as HTMLInputElement
    if (fileInput) fileInput.value = ''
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
          {/* Profile Picture */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Profile Picture</h3>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              {/* Profile Picture Preview */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-highlight/20 border-4 border-border-light dark:border-border-dark flex items-center justify-center">
                  {profilePicPreview || profile.profilePicture ? (
                    <img
                      src={profilePicPreview || profile.profilePicture}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-4xl text-text-secondary-light dark:text-text-secondary-dark">
                      👤
                    </div>
                  )}
                </div>
                {(profilePicPreview || profile.profilePicture) && (
                  <button
                    onClick={removeProfilePicture}
                    className="absolute -top-2 -right-2 w-8 h-8 bg-danger text-white rounded-full flex items-center justify-center hover:bg-danger-hover transition-colors duration-200 shadow-lg"
                    title="Remove profile picture"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Upload Controls */}
              <div className="flex-1">
                <div className="space-y-3">
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureChange}
                      className="hidden"
                      id="profile-pic-upload"
                    />
                    <label
                      htmlFor="profile-pic-upload"
                      className="btn-primary cursor-pointer inline-block"
                    >
                      📷 Upload Photo
                    </label>
                  </div>
                  <div className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                    <p>• Recommended: Square image, at least 200x200px</p>
                    <p>• Supported formats: JPG, PNG, GIF</p>
                    <p>• Maximum file size: 5MB</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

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
