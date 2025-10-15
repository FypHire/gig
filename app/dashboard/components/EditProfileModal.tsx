'use client'

import React, { useState } from 'react'
import { X, Upload, Plus, Trash2 } from 'lucide-react'

interface EditProfileModalProps {
  profile: any
  isOpen: boolean
  onClose: () => void
  onSave: (updatedProfile: any) => void
}

export default function EditProfileModal({ profile, isOpen, onClose, onSave }: EditProfileModalProps) {
  const [formData, setFormData] = useState(profile)
  const [newSkill, setNewSkill] = useState('')
  const [newExperience, setNewExperience] = useState({
    title: '',
    company: '',
    duration: '',
    description: ''
  })
  const [newEducation, setNewEducation] = useState({
    degree: '',
    school: '',
    year: ''
  })
  const [newContribution, setNewContribution] = useState({
    name: '',
    description: '',
    stars: 0,
    url: ''
  })

  if (!isOpen) return null

  const handleSave = () => {
    onSave(formData)
    onClose()
  }

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, newSkill.trim()]
      })
      setNewSkill('')
    }
  }

  const removeSkill = (skill: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((s: string) => s !== skill)
    })
  }

  const addExperience = () => {
    if (newExperience.title && newExperience.company) {
      setFormData({
        ...formData,
        experience: [...formData.experience, newExperience]
      })
      setNewExperience({ title: '', company: '', duration: '', description: '' })
    }
  }

  const removeExperience = (index: number) => {
    setFormData({
      ...formData,
      experience: formData.experience.filter((_: any, i: number) => i !== index)
    })
  }

  const addEducation = () => {
    if (newEducation.degree && newEducation.school) {
      setFormData({
        ...formData,
        education: [...formData.education, newEducation]
      })
      setNewEducation({ degree: '', school: '', year: '' })
    }
  }

  const removeEducation = (index: number) => {
    setFormData({
      ...formData,
      education: formData.education.filter((_: any, i: number) => i !== index)
    })
  }

  const addContribution = () => {
    if (newContribution.name && newContribution.description) {
      setFormData({
        ...formData,
        openSourceContributions: [...formData.openSourceContributions, newContribution]
      })
      setNewContribution({ name: '', description: '', stars: 0, url: '' })
    }
  }

  const removeContribution = (index: number) => {
    setFormData({
      ...formData,
      openSourceContributions: formData.openSourceContributions.filter((_: any, i: number) => i !== index)
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm overflow-y-auto p-4">
      <div className="w-full max-w-4xl bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light/50 dark:border-border-dark/50 sticky top-0 bg-surface-light dark:bg-surface-dark rounded-t-2xl z-10">
          <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Edit Profile</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-background-light dark:hover:bg-background-dark transition-colors"
          >
            <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Basic Info */}
          <div>
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Website
                </label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Bio
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark resize-none"
                placeholder="Tell us about yourself..."
              />
            </div>
          </div>

          {/* Skills */}
          <div>
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">Skills</h3>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                placeholder="Add a skill"
                className="flex-1 px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <button
                onClick={addSkill}
                className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill: string, index: number) => (
                <span
                  key={index}
                  className="flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                >
                  {skill}
                  <button
                    onClick={() => removeSkill(skill)}
                    className="text-primary hover:text-primary/70 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div>
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">Experience</h3>
            <div className="space-y-4 mb-4">
              {formData.experience.map((exp: any, index: number) => (
                <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{exp.title}</h4>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">{exp.company} • {exp.duration}</p>
                      <p className="text-sm text-text_primary-light dark:text-text_primary-dark mt-1">{exp.description}</p>
                    </div>
                    <button
                      onClick={() => removeExperience(index)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              <input
                type="text"
                value={newExperience.title}
                onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })}
                placeholder="Job title"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <input
                type="text"
                value={newExperience.company}
                onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                placeholder="Company"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <input
                type="text"
                value={newExperience.duration}
                onChange={(e) => setNewExperience({ ...newExperience, duration: e.target.value })}
                placeholder="Duration (e.g., 2022 - Present)"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <button
                onClick={addExperience}
                className="px-4 py-2 bg-accent text-black rounded-lg hover:bg-accent/90 transition-colors font-medium"
              >
                Add Experience
              </button>
            </div>
            <textarea
              value={newExperience.description}
              onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
              placeholder="Description"
              rows={2}
              className="w-full px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark resize-none"
            />
          </div>

          {/* Education */}
          <div>
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">Education</h3>
            <div className="space-y-4 mb-4">
              {formData.education.map((edu: any, index: number) => (
                <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{edu.degree}</h4>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">{edu.school} • {edu.year}</p>
                    </div>
                    <button
                      onClick={() => removeEducation(index)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={newEducation.degree}
                onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })}
                placeholder="Degree"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <input
                type="text"
                value={newEducation.school}
                onChange={(e) => setNewEducation({ ...newEducation, school: e.target.value })}
                placeholder="School"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <input
                type="text"
                value={newEducation.year}
                onChange={(e) => setNewEducation({ ...newEducation, year: e.target.value })}
                placeholder="Year"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
            </div>
            <button
              onClick={addEducation}
              className="mt-3 px-4 py-2 bg-accent text-black rounded-lg hover:bg-accent/90 transition-colors font-medium"
            >
              Add Education
            </button>
          </div>

          {/* Open Source Contributions */}
          <div>
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">Open Source Contributions</h3>
            <div className="space-y-4 mb-4">
              {formData.openSourceContributions.map((contrib: any, index: number) => (
                <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{contrib.name}</h4>
                      <p className="text-sm text-text_primary-light dark:text-text_primary-dark mt-1">{contrib.description}</p>
                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">⭐ {contrib.stars} stars</p>
                    </div>
                    <button
                      onClick={() => removeContribution(index)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              <input
                type="text"
                value={newContribution.name}
                onChange={(e) => setNewContribution({ ...newContribution, name: e.target.value })}
                placeholder="Project name"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <input
                type="url"
                value={newContribution.url}
                onChange={(e) => setNewContribution({ ...newContribution, url: e.target.value })}
                placeholder="GitHub URL"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <input
                type="number"
                value={newContribution.stars}
                onChange={(e) => setNewContribution({ ...newContribution, stars: parseInt(e.target.value) || 0 })}
                placeholder="Stars"
                className="px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <button
                onClick={addContribution}
                className="px-4 py-2 bg-accent text-black rounded-lg hover:bg-accent/90 transition-colors font-medium"
              >
                Add Contribution
              </button>
            </div>
            <textarea
              value={newContribution.description}
              onChange={(e) => setNewContribution({ ...newContribution, description: e.target.value })}
              placeholder="Contribution description"
              rows={2}
              className="w-full px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-border-light/50 dark:border-border-dark/50 bg-surface-light dark:bg-surface-dark rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-border-light dark:border-border-dark text-text_primary-light dark:text-text_primary-dark rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors font-medium"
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
      </div>
    </div>
  )
}