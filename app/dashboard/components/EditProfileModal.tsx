'use client'

import React, { useState, useRef } from 'react'
import { X, Upload, Plus, Trash2, Camera, Image as ImageIcon } from 'lucide-react'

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
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    technologies: '',
    url: '',
    image: ''
  })
  
  const profilePicInputRef = useRef<HTMLInputElement>(null)
  const bannerImageInputRef = useRef<HTMLInputElement>(null)

  if (!isOpen) return null

  const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData({ ...formData, profilePicture: reader.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleBannerImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData({ ...formData, bannerImage: reader.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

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

  const addProject = () => {
    if (newProject.name && newProject.description) {
      setFormData({
        ...formData,
        projects: [...(formData.projects || []), newProject]
      })
      setNewProject({ name: '', description: '', technologies: '', url: '', image: '' })
    }
  }

  const removeProject = (index: number) => {
    setFormData({
      ...formData,
      projects: (formData.projects || []).filter((_: any, i: number) => i !== index)
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md overflow-y-auto p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-5xl bg-surface-light dark:bg-surface-dark rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-hide border border-border-light/20 dark:border-border-dark/20 animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-8 border-b border-border-light/30 dark:border-border-dark/30 sticky top-0 bg-gradient-to-r from-surface-light to-surface-light/95 dark:from-surface-dark dark:to-surface-dark/95 backdrop-blur-sm rounded-t-3xl z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <Upload size={20} className="text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark bg-gradient-to-r from-text_primary-light to-primary dark:from-text_primary-dark dark:to-primary bg-clip-text text-transparent">
                Edit Profile
              </h2>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Update your professional information</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 rounded-xl hover:bg-background-light dark:hover:bg-background-dark transition-all duration-200 hover:scale-105 group"
          >
            <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark group-hover:text-text_primary-light dark:group-hover:text-text_primary-dark transition-colors" />
          </button>
        </div>

        <div className="p-8 space-y-10">
          {/* Profile Picture & Banner */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Camera size={18} className="text-primary" />
              </div>
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Profile Images</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Profile Picture Upload */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Profile Picture
                </label>
                <div className="flex flex-col items-center gap-4">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-full border-4 border-border-light dark:border-border-dark overflow-hidden bg-gradient-to-br from-primary to-accent">
                      {formData.profilePicture ? (
                        <img src={formData.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white text-3xl font-bold">
                          {formData.name[0]}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => profilePicInputRef.current?.click()}
                      className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    >
                      <Camera size={24} className="text-white" />
                    </button>
                  </div>
                  <input
                    ref={profilePicInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePicChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => profilePicInputRef.current?.click()}
                    className="px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 border border-primary/20"
                  >
                    <Upload size={16} />
                    Upload Picture
                  </button>
                </div>
              </div>

              {/* Banner Image Upload */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Banner Image
                </label>
                <div className="flex flex-col gap-4">
                  <div className="relative group h-32 rounded-xl overflow-hidden border-2 border-border-light dark:border-border-dark">
                    {formData.bannerImage ? (
                      <img src={formData.bannerImage} alt="Banner" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/40 via-accent/30 to-primary/50 flex items-center justify-center">
                        <ImageIcon size={32} className="text-white/50" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => bannerImageInputRef.current?.click()}
                      className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    >
                      <Camera size={24} className="text-white" />
                    </button>
                  </div>
                  <input
                    ref={bannerImageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBannerImageChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bannerImageInputRef.current?.click()}
                    className="px-4 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 border border-accent/20"
                  >
                    <Upload size={16} />
                    Upload Banner
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <span className="text-primary text-sm font-bold">👤</span>
              </div>
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Basic Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Username
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                  placeholder="Choose a username"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                  placeholder="City, Country"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Website
                </label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>
            <div className="mt-6 space-y-2">
              <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                Bio
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-none placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                placeholder="Tell us about yourself, your experience, and what makes you unique..."
              />
            </div>
          </div>

          {/* Skills */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center">
                <span className="text-accent text-sm font-bold">⚡</span>
              </div>
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Skills & Expertise</h3>
            </div>
            <div className="flex gap-3 mb-6">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                placeholder="Add a skill (e.g., React, Python, Design)"
                className="flex-1 px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
              />
              <button
                onClick={addSkill}
                className="px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2"
              >
                <Plus size={16} />
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              {formData.skills.map((skill: string, index: number) => (
                <span
                  key={index}
                  className="group flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary rounded-full text-sm font-semibold border border-primary/20 hover:from-primary/30 hover:to-primary/20 hover:scale-105 transition-all duration-200 cursor-pointer"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {skill}
                  <button
                    onClick={() => removeSkill(skill)}
                    className="text-primary/70 hover:text-primary hover:scale-110 transition-all duration-200"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              {formData.skills.length === 0 && (
                <div className="w-full text-center py-8 text-text_secondary-light dark:text-text_secondary-dark">
                  <div className="text-4xl mb-2">🎯</div>
                  <p>Add your skills to showcase your expertise</p>
                </div>
              )}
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

          {/* Projects */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Projects</h3>
            </div>
            <div className="space-y-4 mb-6">
              {(formData.projects || []).map((project: any, index: number) => (
                <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 hover:shadow-lg transition-all duration-200 group">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark text-lg mb-1">{project.name}</h4>
                      <p className="text-sm text-text_primary-light dark:text-text_primary-dark mb-2">{project.description}</p>
                      {project.technologies && (
                        <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">
                          <span className="font-medium">Technologies:</span> {project.technologies}
                        </p>
                      )}
                      {project.url && (
                        <a 
                          href={project.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80 transition-colors text-sm font-medium"
                        >
                          View Project →
                        </a>
                      )}
                    </div>
                    <button
                      onClick={() => removeProject(index)}
                      className="text-red-500 hover:text-red-700 transition-colors p-1 hover:scale-110"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="Project name"
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
              />
              <input
                type="url"
                value={newProject.url}
                onChange={(e) => setNewProject({ ...newProject, url: e.target.value })}
                placeholder="Project URL (optional)"
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
              />
              <input
                type="text"
                value={newProject.technologies}
                onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
                placeholder="Technologies used (e.g., React, Node.js, MongoDB)"
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
              />
              <button
                onClick={addProject}
                className="px-6 py-3 bg-gradient-to-r from-accent to-accent/90 text-black rounded-xl hover:from-accent/90 hover:to-accent transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-2"
              >
                <Plus size={16} />
                Add Project
              </button>
            </div>
            <textarea
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              placeholder="Describe your project, what it does, and what you learned..."
              rows={3}
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-none placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
            {(formData.projects || []).length === 0 && (
              <div className="w-full text-center py-8 text-text_secondary-light dark:text-text_secondary-dark">
                <p>Showcase your projects and build your portfolio</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center p-8 border-t border-border-light/30 dark:border-border-dark/30 bg-gradient-to-r from-surface-light/95 to-surface-light dark:from-surface-dark/95 dark:to-surface-dark backdrop-blur-sm rounded-b-3xl">
          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
            💡 <span className="font-medium">Tip:</span> Keep your profile updated to attract better opportunities
          </div>
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-border-light/50 dark:border-border-dark/50 text-text_primary-light dark:text-text_primary-dark rounded-xl hover:bg-background-light dark:hover:bg-background-dark transition-all duration-200 font-semibold hover:scale-105"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-8 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}