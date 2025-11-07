'use client'

import React, { useState, useEffect } from 'react'
import { X, ChevronRight, ChevronLeft, Check, Upload, Camera, Image as ImageIcon, Plus, Trash2, FileText } from 'lucide-react'
import ImageUpload from './ImageUpload'
import { useUser } from '../../contexts/UserContext'
import { profileApi } from '../../utils/api'

interface OnboardingFlowProps {
  onComplete: () => void
}

const TOTAL_STEPS = 8

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { user, refreshUser } = useUser()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    // Step 1: Profile Images
    profilePicture: user?.profilePicture || '',
    bannerImage: user?.bannerImage || '',

    // Step 2: Basic Information
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',

    // Step 3: Skills
    skills: user?.skills || [],

    // Step 4: Experience
    experience: user?.experience || [],

    // Step 5: Education
    education: user?.education || [],

    // Step 6: Open Source Contributions
    openSourceContributions: user?.openSourceContributions || [],

    // Step 7: Projects
    projects: user?.projects || [],
    
    // Step 8: Resume
    resumes: (user as any)?.resumes || []
  })

  // Update formData when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        profilePicture: user.profilePicture || '',
        bannerImage: user.bannerImage || '',
        name: user.name || '',
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || '',
        skills: user.skills || [],
        experience: user.experience || [],
        education: user.education || [],
        openSourceContributions: user.openSourceContributions || [],
        projects: user.projects || [],
        resumes: (user as any).resumes || []
      })
    }
  }, [user])

  const [newSkill, setNewSkill] = useState('')
  const [newExperience, setNewExperience] = useState({
    title: '',
    employmentType: '',
    company: '',
    isCurrentlyWorking: false,
    startMonth: '',
    startYear: '',
    endMonth: '',
    endYear: '',
    location: '',
    locationType: '',
    description: '',
    profileHeadline: '',
    jobSource: '',
    skills: [] as string[],
    media: [] as string[]
  })
  const [newEducation, setNewEducation] = useState({
    school: '',
    degree: '',
    fieldOfStudy: '',
    startMonth: '',
    startYear: '',
    endMonth: '',
    endYear: '',
    grade: ''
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
    skills: [] as string[],
    media: [] as string[],
    isCurrentlyWorking: false,
    startMonth: '',
    startYear: '',
    endMonth: '',
    endYear: '',
    contributors: [] as string[],
    associatedWith: '',
    url: ''
  })
  const [newProjectSkill, setNewProjectSkill] = useState('')
  const [newExperienceSkill, setNewExperienceSkill] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingResume, setIsUploadingResume] = useState(false)
  const resumeFileInputRef = React.useRef<HTMLInputElement>(null)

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
    if (newExperience.title && newExperience.company && newExperience.startYear) {
      setFormData({
        ...formData,
        experience: [...formData.experience, newExperience]
      })
      setNewExperience({
        title: '',
        employmentType: '',
        company: '',
        isCurrentlyWorking: false,
        startMonth: '',
        startYear: '',
        endMonth: '',
        endYear: '',
        location: '',
        locationType: '',
        description: '',
        profileHeadline: '',
        jobSource: '',
        skills: [],
        media: []
      })
    }
  }

  const removeExperience = (index: number) => {
    setFormData({
      ...formData,
      experience: formData.experience.filter((_: any, i: number) => i !== index)
    })
  }

  const addEducation = () => {
    if (newEducation.school && newEducation.startYear) {
      setFormData({
        ...formData,
        education: [...formData.education, newEducation]
      })
      setNewEducation({
        school: '',
        degree: '',
        fieldOfStudy: '',
        startMonth: '',
        startYear: '',
        endMonth: '',
        endYear: '',
        grade: ''
      })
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
        projects: [...formData.projects, newProject]
      })
      setNewProject({
        name: '',
        description: '',
        skills: [],
        media: [],
        isCurrentlyWorking: false,
        startMonth: '',
        startYear: '',
        endMonth: '',
        endYear: '',
        contributors: [],
        associatedWith: '',
        url: ''
      })
    }
  }

  const removeProject = (index: number) => {
    setFormData({
      ...formData,
      projects: formData.projects.filter((_: any, i: number) => i !== index)
    })
  }

  const addExperienceSkill = (skill: string) => {
    if (skill.trim() && !newExperience.skills.includes(skill.trim())) {
      setNewExperience({ ...newExperience, skills: [...newExperience.skills, skill.trim()] })
    }
  }

  const removeExperienceSkill = (skill: string) => {
    setNewExperience({ ...newExperience, skills: newExperience.skills.filter(s => s !== skill) })
  }

  const addProjectSkill = (skill: string) => {
    if (skill.trim() && !newProject.skills.includes(skill.trim())) {
      setNewProject({ ...newProject, skills: [...newProject.skills, skill.trim()] })
    }
  }

  const removeProjectSkill = (skill: string) => {
    setNewProject({ ...newProject, skills: newProject.skills.filter(s => s !== skill) })
  }

  const handleSave = async () => {
    if (!user) return

    try {
      setIsSaving(true)
      console.log('Saving profile data:', formData)

      // Save profile data
      const response = await profileApi.updateProfile(user._id, formData)
      console.log('Profile update response:', response)

      // Refresh user data to get updated fields
      await refreshUser()

      // Mark onboarding as completed
      localStorage.setItem('onboardingCompleted', 'true')

      // Call onComplete callback
      onComplete()
    } catch (error) {
      console.error('Error saving profile:', error)
      alert('Failed to save profile. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1)
    } else {
      handleSave()
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1: // Profile Images - optional, can skip
        return true
      case 2: // Basic Information - name required
        return formData.name.trim().length > 0
      case 3: // Resume - optional, can skip
        return true
      case 4: // Skills - optional, can skip
        return true
      case 5: // Experience - optional, can skip
        return true
      case 6: // Education - optional, can skip
        return true
      case 7: // Open Source Contributions - optional, can skip
        return true
      case 8: // Projects - optional, can skip
        return true
      default:
        return false
    }
  }

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Profile Images'
      case 2: return 'Basic Information'
      case 3: return 'Upload Resume'
      case 4: return 'Skills & Expertise'
      case 5: return 'Professional Experience'
      case 6: return 'Education'
      case 7: return 'Open Source Contributions'
      case 8: return 'Projects'
      default: return ''
    }
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return renderProfileImages()
      case 2:
        return renderBasicInfo()
      case 3:
        return renderResume()
      case 4:
        return renderSkills()
      case 5:
        return renderExperience()
      case 6:
        return renderEducation()
      case 7:
        return renderContributions()
      case 8:
        return renderProjects()
      default:
        return null
    }
  }

  const renderProfileImages = () => (
    <div className="space-y-8">
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-gradient-to-br from-primary to-yellow-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/50 animate-bounce-slow">
          <Camera className="text-black" size={40} />
        </div>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
          Make a Great First Impression
        </h3>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Upload your profile picture and banner to stand out and make your profile memorable
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gradient-to-br from-yellow-50 to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 border-2 border-primary/30 dark:border-gray-700 hover:border-primary dark:hover:border-primary transition-all duration-300 hover:shadow-xl">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 dark:bg-primary/10 rounded-full mb-4">
              <span className="text-2xl">👤</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-primary">Profile Picture</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              This will be displayed on your profile and posts
            </p>
          </div>
          <div className="flex justify-center">
            <ImageUpload
              currentImage={formData.profilePicture}
              onImageChange={(imageUrl) => setFormData({ ...formData, profilePicture: imageUrl })}
              type="profile"
              className="w-48 h-48"
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-yellow-50 dark:from-gray-900 dark:to-gray-800 rounded-2xl p-8 border-2 border-gray-300 dark:border-gray-700 hover:border-primary dark:hover:border-primary transition-all duration-300 hover:shadow-xl">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-full mb-4">
              <span className="text-2xl">🎨</span>
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-300">Banner Image</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              A wide banner image for your profile header
            </p>
          </div>
          <ImageUpload
            currentImage={formData.bannerImage}
            onImageChange={(imageUrl) => setFormData({ ...formData, bannerImage: imageUrl })}
            type="banner"
            className="h-48"
          />
        </div>
      </div>
    </div>
  )

  const renderBasicInfo = () => (
    <div className="space-y-6">
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-500/50">
          <span className="text-5xl">✨</span>
        </div>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
          Tell Us About Yourself
        </h3>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Share your basic information to help others connect with you
        </p>
      </div>

      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300 shadow-lg">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span className="text-lg">👤</span>
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter your full name"
            className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 dark:text-white placeholder:text-gray-400 text-lg font-medium"
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 border-gray-200 dark:border-gray-700 hover:border-primary dark:hover:border-primary transition-all duration-300 shadow-lg">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span className="text-lg">📝</span>
            Bio
          </label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={5}
            placeholder="Tell us about yourself, your experience, and what makes you unique..."
            className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 text-gray-900 dark:text-white resize-none placeholder:text-gray-400"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 border-gray-200 dark:border-gray-700 hover:border-green-400 dark:hover:border-green-500 transition-all duration-300 shadow-lg">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <span className="text-lg">📍</span>
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="City, Country"
              className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border-2 border-gray-200 dark:border-gray-700 hover:border-orange-400 dark:hover:border-orange-500 transition-all duration-300 shadow-lg">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <span className="text-lg">🌐</span>
              Website
            </label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              placeholder="https://yourwebsite.com"
              className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>
        </div>
      </div>
    </div>
  )

  const renderSkills = () => (
    <div className="space-y-6">
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-yellow-500/50">
          <span className="text-5xl">🎯</span>
        </div>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
          Showcase Your Skills
        </h3>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Add your technical and professional skills to highlight your expertise
        </p>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="bg-gradient-to-r from-yellow-50 to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6 border-2 border-primary/30 dark:border-gray-700 shadow-lg mb-8">
          <div className="flex gap-3">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              placeholder="Add a skill (e.g., React, Python, Design)"
              className="flex-1 px-5 py-4 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 text-gray-900 dark:text-white placeholder:text-gray-400 text-lg"
            />
            <button
              onClick={addSkill}
              className="px-8 py-4 bg-primary hover:bg-primary/90 text-black rounded-xl transition-all duration-200 font-bold shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2"
            >
              <Plus size={20} />
              Add
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border-2 border-gray-200 dark:border-gray-700 shadow-lg min-h-[300px]">
          {formData.skills.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="text-2xl">✨</span>
                  Your Skills ({formData.skills.length})
                </h4>
              </div>
              <div className="flex flex-wrap gap-3">
                {formData.skills.map((skill: string, index: number) => (
                  <span
                    key={index}
                    className="group flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary/20 to-yellow-100 dark:from-primary/10 dark:to-yellow-900/20 text-gray-900 dark:text-primary rounded-full text-sm font-bold border-2 border-primary/30 dark:border-primary/50 hover:from-primary/30 hover:to-yellow-200 dark:hover:from-primary/20 dark:hover:to-yellow-800/30 hover:scale-105 transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg"
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      className="text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:scale-125 transition-all duration-200 bg-white dark:bg-gray-800 rounded-full p-1"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-full flex items-center justify-center mb-6">
                <span className="text-6xl">🎯</span>
              </div>
              <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No skills added yet</h4>
              <p className="text-gray-600 dark:text-gray-400">Start adding your skills to showcase your expertise</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderExperience = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">💼</span>
        </div>
        <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
          Professional Experience
        </h2>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Add your work experience (optional - you can skip this step)
        </p>
      </div>

      <div className="space-y-4 mb-6">
        {formData.experience.map((exp: any, index: number) => (
          <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{exp.title}</h4>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">{exp.company} • {exp.employmentType}</p>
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

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Title
          </label>
          <input
            type="text"
            value={newExperience.title}
            onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })}
            placeholder="Ex: Retail Sales Manager"
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Company
            </label>
            <input
              type="text"
              value={newExperience.company}
              onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
              placeholder="Ex: Microsoft"
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Employment type
            </label>
            <select
              value={newExperience.employmentType}
              onChange={(e) => setNewExperience({ ...newExperience, employmentType: e.target.value })}
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
            >
              <option value="">Please select</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
              <option value="Freelance">Freelance</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="currentlyWorking"
            checked={newExperience.isCurrentlyWorking}
            onChange={(e) => setNewExperience({ ...newExperience, isCurrentlyWorking: e.target.checked, endMonth: '', endYear: '' })}
            className="w-4 h-4 rounded border-border-light dark:border-border-dark focus:ring-2 focus:ring-primary"
          />
          <label htmlFor="currentlyWorking" className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
            I am currently working in this role
          </label>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Start date
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newExperience.startMonth}
                onChange={(e) => setNewExperience({ ...newExperience, startMonth: e.target.value })}
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="">Month</option>
                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
              <select
                value={newExperience.startYear}
                onChange={(e) => setNewExperience({ ...newExperience, startYear: e.target.value })}
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="">Year</option>
                {Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year.toString()}>{year}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              End date
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newExperience.endMonth}
                onChange={(e) => setNewExperience({ ...newExperience, endMonth: e.target.value })}
                disabled={newExperience.isCurrentlyWorking}
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Month</option>
                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
              <select
                value={newExperience.endYear}
                onChange={(e) => setNewExperience({ ...newExperience, endYear: e.target.value })}
                disabled={newExperience.isCurrentlyWorking}
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Year</option>
                {Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year.toString()}>{year}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Description
          </label>
          <textarea
            value={newExperience.description}
            onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
            placeholder="List your major duties and successes"
            rows={4}
            maxLength={2000}
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-y placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
          <div className="text-right text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
            {newExperience.description.length}/2,000
          </div>
        </div>
      </div>
      <button
        onClick={addExperience}
        disabled={!newExperience.title || !newExperience.company || !newExperience.startYear}
        className="mt-4 px-6 py-3 bg-gradient-to-r from-accent to-accent/90 text-black rounded-xl hover:from-accent/90 hover:to-accent transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Add Experience
      </button>
    </div>
  )

  const renderEducation = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🎓</span>
        </div>
        <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
          Education
        </h2>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Add your educational background (optional - you can skip this step)
        </p>
      </div>

      <div className="space-y-4 mb-6">
        {formData.education.map((edu: any, index: number) => (
          <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{edu.degree || 'Degree'}</h4>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">{edu.school} • {edu.fieldOfStudy}</p>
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

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            School <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={newEducation.school}
            onChange={(e) => setNewEducation({ ...newEducation, school: e.target.value })}
            placeholder="Ex: Boston University"
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Degree
            </label>
            <input
              type="text"
              value={newEducation.degree}
              onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })}
              placeholder="Ex: Bachelor's"
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Field of study
            </label>
            <input
              type="text"
              value={newEducation.fieldOfStudy}
              onChange={(e) => setNewEducation({ ...newEducation, fieldOfStudy: e.target.value })}
              placeholder="Ex: Business"
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Start date
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newEducation.startMonth}
                onChange={(e) => setNewEducation({ ...newEducation, startMonth: e.target.value })}
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="">Month</option>
                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
              <select
                value={newEducation.startYear}
                onChange={(e) => setNewEducation({ ...newEducation, startYear: e.target.value })}
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="">Year</option>
                {Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year.toString()}>{year}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              End date (or expected)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newEducation.endMonth}
                onChange={(e) => setNewEducation({ ...newEducation, endMonth: e.target.value })}
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="">Month</option>
                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
              <select
                value={newEducation.endYear}
                onChange={(e) => setNewEducation({ ...newEducation, endYear: e.target.value })}
                className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="">Year</option>
                {Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year.toString()}>{year}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Grade
          </label>
          <input
            type="text"
            value={newEducation.grade}
            onChange={(e) => setNewEducation({ ...newEducation, grade: e.target.value })}
            placeholder="Grade"
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
        </div>
      </div>
      <button
        onClick={addEducation}
        disabled={!newEducation.school || !newEducation.startYear}
        className="mt-4 px-6 py-3 bg-gradient-to-r from-accent to-accent/90 text-black rounded-xl hover:from-accent/90 hover:to-accent transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Add Education
      </button>
    </div>
  )

  const renderContributions = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">💻</span>
        </div>
        <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
          Open Source Contributions
        </h2>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Share your open source contributions (optional - you can skip this step)
        </p>
      </div>

      <div className="space-y-4 mb-6">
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

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Project name
            </label>
            <input
              type="text"
              value={newContribution.name}
              onChange={(e) => setNewContribution({ ...newContribution, name: e.target.value })}
              placeholder="Project name"
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              GitHub URL
            </label>
            <input
              type="url"
              value={newContribution.url}
              onChange={(e) => setNewContribution({ ...newContribution, url: e.target.value })}
              placeholder="GitHub URL"
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Stars
            </label>
            <input
              type="number"
              value={newContribution.stars}
              onChange={(e) => setNewContribution({ ...newContribution, stars: parseInt(e.target.value) || 0 })}
              placeholder="Stars"
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={addContribution}
              disabled={!newContribution.name || !newContribution.description}
              className="w-full px-4 py-3 bg-gradient-to-r from-accent to-accent/90 text-black rounded-xl hover:from-accent/90 hover:to-accent transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Contribution
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Contribution description
          </label>
          <textarea
            value={newContribution.description}
            onChange={(e) => setNewContribution({ ...newContribution, description: e.target.value })}
            placeholder="Contribution description"
            rows={3}
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-none placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
        </div>
      </div>
    </div>
  )

  const renderProjects = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🚀</span>
        </div>
        <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
          Projects
        </h2>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Showcase your projects (optional - you can skip this step)
        </p>
      </div>

      <div className="space-y-4 mb-6">
        {formData.projects.map((project: any, index: number) => (
          <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{project.name}</h4>
                <p className="text-sm text-text_primary-light dark:text-text_primary-dark mt-1">{project.description}</p>
              </div>
              <button
                onClick={() => removeProject(index)}
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Project name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={newProject.name}
            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
            placeholder="Project name"
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Description
          </label>
          <textarea
            value={newProject.description}
            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
            placeholder="Describe your project"
            rows={4}
            maxLength={2000}
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-y placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
          <div className="text-right text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
            {newProject.description.length}/2,000
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Skills
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newProjectSkill}
              onChange={(e) => setNewProjectSkill(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addProjectSkill(newProjectSkill), setNewProjectSkill(''))}
              placeholder="Add a skill"
              className="flex-1 px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
            <button
              type="button"
              onClick={() => { addProjectSkill(newProjectSkill); setNewProjectSkill('') }}
              className="px-4 py-3 border border-primary text-primary rounded-xl hover:bg-primary/10 transition-all duration-200 font-medium flex items-center gap-2"
            >
              <Plus size={16} />
              Add skill
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {newProject.skills.map((skill, idx) => (
              <span key={idx} className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium flex items-center gap-2">
                {skill}
                <button onClick={() => removeProjectSkill(skill)} className="hover:text-primary/70">
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Project URL
          </label>
          <input
            type="url"
            value={newProject.url}
            onChange={(e) => setNewProject({ ...newProject, url: e.target.value })}
            placeholder="https://yourproject.com"
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
        </div>
      </div>
      <button
        onClick={addProject}
        disabled={!newProject.name || !newProject.description}
        className="mt-4 px-6 py-3 bg-gradient-to-r from-accent to-accent/90 text-black rounded-xl hover:from-accent/90 hover:to-accent transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Add Project
      </button>
    </div>
  )

  const handleResumeFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (!file) return

      // Validate file type (PDF, DOC, DOCX)
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
      const allowedExtensions = ['.pdf', '.doc', '.docx']
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'))
      
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        alert('Please select a PDF, DOC, or DOCX file')
        return
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB')
        return
      }

      try {
        setIsUploadingResume(true)

        // For now, we'll use a data URL as the resume URL
        // In a real app, you'd upload to a cloud service like Cloudinary, AWS S3, etc.
        const resumeUrl = await uploadResumeFile(file)
        const newResume = {
          url: resumeUrl,
          uploadedAt: new Date().toISOString(),
          fileName: file.name
        }
        setFormData({ ...formData, resumes: [...(formData.resumes || []), newResume] })
      } catch (error) {
        console.error('Error uploading resume:', error)
        alert('Failed to upload resume. Please try again.')
      } finally {
        setIsUploadingResume(false)
      }
    }

  const uploadResumeFile = async (file: File): Promise<string> => {
      // This is a mock implementation
      // In a real app, you would:
      // 1. Upload to a cloud service (Cloudinary, AWS S3, etc.)
      // 2. Get the public URL back
      // 3. Return that URL
      
      // For now, we'll create a data URL
      return new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          resolve(e.target?.result as string)
        }
        reader.readAsDataURL(file)
      })
    }

  const handleRemoveResume = (index: number) => {
    const updatedResumes = formData.resumes.filter((_: any, i: number) => i !== index)
    setFormData({ ...formData, resumes: updatedResumes })
    if (resumeFileInputRef.current) {
      resumeFileInputRef.current.value = ''
    }
  }

  const renderResume = () => {
    return (
      <div className="space-y-6">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="text-primary" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
            Upload Resume
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark">
            Upload your resume or CV (optional - you can skip this step)
          </p>
        </div>
        
        <div className="space-y-4">
          <input
            ref={resumeFileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleResumeFileSelect}
            className="hidden"
            disabled={isUploadingResume}
          />

          {/* List of uploaded resumes */}
          {formData.resumes && formData.resumes.length > 0 && (
            <div className="space-y-3">
              {formData.resumes.map((resume: any, index: number) => (
                <div key={index} className="p-4 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-xl border border-border-light/20 dark:border-border-dark/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                        <FileText className="text-primary" size={24} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark mb-1">
                          {resume.fileName || `Resume ${index + 1}`}
                        </h4>
                        <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                          Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}
                        </p>
                        {resume.url.startsWith('data:') && (
                          <a
                            href={resume.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline mt-1 inline-block"
                          >
                            View Resume
                          </a>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveResume(index)}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Upload new resume */}
          <div
              onClick={() => resumeFileInputRef.current?.click()}
              className="relative border-2 border-dashed border-border-light/50 dark:border-border-dark/50 rounded-2xl p-12 text-center cursor-pointer hover:border-primary/50 dark:hover:border-primary/50 transition-all duration-300 group bg-background-light/50 dark:bg-background-dark/50 hover:bg-background-light dark:hover:bg-background-dark"
            >
              <div className="flex flex-col items-center gap-4">
                {isUploadingResume ? (
                  <>
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-text_primary-light dark:text-text_primary-dark font-medium">
                      Uploading resume...
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <Upload className="text-primary" size={32} />
                    </div>
                    <div>
                      <p className="text-text_primary-light dark:text-text_primary-dark font-semibold mb-1">
                        Click to upload your resume
                      </p>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        PDF, DOC, or DOCX (Max 10MB)
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

          <div className="bg-primary/5 dark:bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
              <strong className="text-text_primary-light dark:text-text_primary-dark">Tip:</strong> You can upload multiple resumes. The latest one will be shown in your portfolio. Make sure your resume is up-to-date and highlights your relevant skills and experience.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-gray-900/95 via-black/95 to-gray-900/95 backdrop-blur-xl overflow-y-auto p-4 scrollbar-hide">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="min-h-screen flex items-center justify-center py-4 md:py-8 px-2 md:px-4 relative z-10">
        <div className="w-full max-w-5xl mx-auto">
          {/* Welcome Badge */}
          <div className="text-center mb-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white text-sm font-medium shadow-lg">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Welcome to FypHire! Let's build your profile
            </div>
          </div>

          {/* Main Card */}
          <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
            {/* Progress Steps */}
            <div className="bg-gradient-to-r from-yellow-50 to-gray-50 dark:from-gray-800 dark:to-gray-900 px-4 md:px-8 py-4 md:py-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4 overflow-x-auto scrollbar-hide">
                {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                  <div key={step} className="flex items-center flex-shrink-0">
                    <div className={`relative flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full font-bold text-xs md:text-sm transition-all duration-300 ${step < currentStep
                      ? 'bg-green-500 text-white shadow-lg shadow-green-500/50'
                      : step === currentStep
                        ? 'bg-primary text-black shadow-lg shadow-primary/50 scale-110'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                      }`}>
                      {step < currentStep ? <Check size={16} className="md:w-[18px] md:h-[18px]" /> : step}
                      {step === currentStep && (
                        <div className="absolute inset-0 rounded-full bg-primary animate-ping opacity-75"></div>
                      )}
                    </div>
                    {step < 7 && (
                      <div className={`w-8 md:w-12 lg:w-20 h-1 mx-1 transition-all duration-300 ${step < currentStep ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                        }`}></div>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">
                    {getStepTitle()}
                  </h2>
                  <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Step {currentStep} of {TOTAL_STEPS} • {Math.round((currentStep / TOTAL_STEPS) * 100)}% Complete
                  </p>
                </div>
                <div className="hidden md:block text-right ml-4 flex-shrink-0">
                  <div className="text-2xl md:text-3xl font-bold text-primary">
                    {Math.round((currentStep / TOTAL_STEPS) * 100)}%
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Progress</div>
                </div>
              </div>
            </div>

            {/* Content - Scrollable */}
            <div className="overflow-y-auto overscroll-contain p-4 md:p-8 lg:p-12 scrollbar-hide bg-gradient-to-b from-transparent to-gray-50/50 dark:to-gray-800/50" style={{ maxHeight: 'calc(90vh - 280px)', minHeight: '400px' }}>
              <div className="animate-fade-in w-full max-w-4xl mx-auto">
                {renderStep()}
              </div>
            </div>

            {/* Footer - Always Visible */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border-t border-gray-200 dark:border-gray-700 px-4 md:px-8 py-4 md:py-6">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 md:gap-4">
                <button
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="group w-full sm:w-auto px-6 py-3 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:border-primary hover:text-gray-900 dark:hover:text-white transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                >
                  <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                  Back
                </button>

                <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
                  {currentStep < TOTAL_STEPS && (
                    <button
                      onClick={() => setCurrentStep(TOTAL_STEPS)}
                      className="hidden sm:block px-3 md:px-4 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors text-xs md:text-sm font-medium whitespace-nowrap"
                    >
                      Skip to end
                    </button>
                  )}
                  <button
                    onClick={handleNext}
                    disabled={!canProceed() || isSaving}
                    className="group flex-1 sm:flex-none px-6 md:px-8 py-3 bg-primary hover:bg-primary/90 text-black rounded-xl transition-all duration-200 font-bold shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 min-w-[140px] md:min-w-[160px]"
                  >
                    {currentStep === TOTAL_STEPS ? (
                      <>
                        {isSaving ? (
                          <>
                            <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                            <span className="hidden sm:inline">Saving...</span>
                          </>
                        ) : (
                          <>
                            <span className="hidden sm:inline">Complete Setup</span>
                            <span className="sm:hidden">Complete</span>
                            <Check size={20} className="group-hover:scale-110 transition-transform" />
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        Continue
                        <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Help Text */}
          <div className="text-center mt-6 text-white/80 text-sm">
            <p>Need help? Contact our support team at <span className="font-semibold text-white">support@fyphire.com</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}

