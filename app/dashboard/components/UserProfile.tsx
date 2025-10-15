'use client'

import React, { useState, useEffect } from 'react'
import { useUser } from '../../contexts/UserContext'
import { userApi, ApiError } from '../../utils/api'

export default function UserProfile() {
  const { user, updateUser } = useUser()
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    bio: '',
    profilePicture: '',
    skills: [] as string[],
    resumeUrl: '',
    preferences: {
      jobType: [] as string[],
      location: ''
    }
  })
  const [loading, setLoading] = useState(true)

  const [newSkill, setNewSkill] = useState('')
  const [newJobType, setNewJobType] = useState('')
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null)

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']
  const commonSkills = ['React', 'Node.js', 'TypeScript', 'Python', 'JavaScript', 'CSS', 'HTML', 'MongoDB', 'AWS', 'Docker']

  // Load user data on component mount
  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || '',
        profilePicture: user.profilePicture || '',
        skills: [], // TODO: Add skills field to user model
        resumeUrl: '', // TODO: Add resume field to user model
        preferences: {
          jobType: [], // TODO: Add preferences to user model
          location: ''
        }
      })
      setLoading(false)
    }
  }, [user])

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

  const handleSave = async () => {
    if (!user) return
    
    try {
      await updateUser({
        name: profile.name,
        bio: profile.bio,
        profilePicture: profile.profilePicture
      })
      alert('Profile saved successfully!')
      setIsEditing(false)
    } catch (error) {
      console.error('Error saving profile:', error)
      alert('Failed to save profile. Please try again.')
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleCancel = () => {
    setIsEditing(false)
    // Reset any unsaved changes
    setProfilePicPreview(null)
    setNewSkill('')
    setNewJobType('')
  }

  if (loading) {
    return (
      <div className="w-full">
        <div className="surface-card p-4 sm:p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2 text-text-secondary-light dark:text-text-secondary-dark">Loading profile...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="surface-card p-4 sm:p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">My Profile</h2>
          {!isEditing ? (
            <button
              onClick={handleEdit}
              className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="px-4 py-2 border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Save Changes
              </button>
            </div>
          )}
        </div>
        
        {!isEditing ? (
          /* Read-only View */
          <div className="space-y-6">
            {/* Profile Picture */}
            <div>
              <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Profile Picture</h3>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light/30 dark:border-border-dark/30 shadow-sm">
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20 border-4 border-primary/20 shadow-lg flex items-center justify-center">
                    {profile.profilePicture ? (
                      <img
                        src={profile.profilePicture}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-3xl text-text-secondary-light dark:text-text-secondary-dark">
                        👤
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-1">
                      {profile.name || 'User'}
                    </h4>
                    <p className="text-text-secondary-light dark:text-text-secondary-dark">
                      {profile.email || 'No email provided'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light/30 dark:border-border-dark/30 shadow-sm">
                  <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-3">Name</label>
                  <div className="text-lg font-medium text-text-primary-light dark:text-text-primary-dark">
                    {profile.name || 'Not provided'}
                  </div>
                </div>
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light/30 dark:border-border-dark/30 shadow-sm">
                  <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-3">Email</label>
                  <div className="text-lg font-medium text-text-primary-light dark:text-text-primary-dark">
                    {profile.email || 'Not provided'}
                  </div>
                </div>
              </div>
              {profile.bio && (
                <div className="mt-6">
                  <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light/30 dark:border-border-dark/30 shadow-sm">
                    <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-3">Bio</label>
                    <div className="text-lg text-text-primary-light dark:text-text-primary-dark">
                      {profile.bio}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Skills */}
            <div>
              <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Skills</h3>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light/30 dark:border-border-dark/30 shadow-sm">
                <div className="flex flex-wrap gap-3">
                  {profile.skills.length > 0 ? (
                    profile.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary rounded-full text-sm font-semibold border border-primary/20 shadow-sm"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-text-secondary-light dark:text-text-secondary-dark text-lg">No skills added</span>
                  )}
                </div>
              </div>
            </div>

            {/* Job Preferences */}
            <div>
              <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Job Preferences</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light/30 dark:border-border-dark/30 shadow-sm">
                  <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-3">Job Types</label>
                  <div className="flex flex-wrap gap-3">
                    {profile.preferences.jobType.length > 0 ? (
                      profile.preferences.jobType.map((type, index) => (
                        <span
                          key={index}
                          className="px-4 py-2 bg-gradient-to-r from-accent/20 to-accent/10 text-accent rounded-full text-sm font-semibold border border-accent/20 shadow-sm"
                        >
                          {type}
                        </span>
                      ))
                    ) : (
                      <span className="text-text-secondary-light dark:text-text-secondary-dark text-lg">No preferences set</span>
                    )}
                  </div>
                </div>
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light/30 dark:border-border-dark/30 shadow-sm">
                  <label className="block text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark mb-3">Location</label>
                  <div className="text-lg font-medium text-text-primary-light dark:text-text-primary-dark">
                    {profile.preferences.location || 'Not specified'}
                  </div>
                </div>
              </div>
            </div>

            {/* Resume */}
            <div>
              <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-4">Resume</h3>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light/30 dark:border-border-dark/30 shadow-sm">
                {profile.resumeUrl ? (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-primary/20 to-primary/10 text-primary rounded-lg hover:from-primary/30 hover:to-primary/20 transition-all duration-200 font-semibold border border-primary/20 shadow-sm"
                  >
                    <span className="text-xl">📄</span>
                    View Resume
                  </a>
                ) : (
                  <div className="flex items-center gap-3 text-text-secondary-light dark:text-text-secondary-dark text-lg">
                    <span className="text-xl">📄</span>
                    No resume uploaded
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Edit View */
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
            <div className="mt-4">
              <label className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
                Bio
              </label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="input-field"
                placeholder="Tell us about yourself..."
                rows={3}
              />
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
                      className="bg-primary/10 text-black text-sm font-medium px-3 py-1 rounded-full flex items-center gap-1"
                    >
                      {skill}
                      <button
                        onClick={() => removeSkill(skill)}
                        className="text-black/70 hover:text-black transition-colors duration-200"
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
          </div>
        )}
      </div>
    </div>
  )
}
