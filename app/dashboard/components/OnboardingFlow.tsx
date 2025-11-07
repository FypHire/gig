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
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Camera className="text-primary" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
          Add Profile Images
        </h2>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Upload your profile picture and banner to personalize your profile
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-[500px]">
        <div className="space-y-4">
          <div className="text-center">
            <label className="block text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Profile Picture
            </label>
            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-4">
              This will be displayed on your profile and posts
            </p>
          </div>
          <div className="flex justify-center">
            <ImageUpload
              currentImage={formData.profilePicture}
              onImageChange={(imageUrl) => setFormData({ ...formData, profilePicture: imageUrl })}
              type="profile"
              className="w-40 h-40"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="text-center">
            <label className="block text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Banner Image
            </label>
            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-4">
              A wide banner image for your profile header
            </p>
          </div>
          <ImageUpload
            currentImage={formData.bannerImage}
            onImageChange={(imageUrl) => setFormData({ ...formData, bannerImage: imageUrl })}
            type="banner"
            className="h-40"
          />
        </div>
      </div>
    </div>
  )

  const renderBasicInfo = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">👤</span>
        </div>
        <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
          Basic Information
        </h2>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Tell us about yourself
        </p>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter your full name"
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Bio
          </label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={4}
            placeholder="Tell us about yourself, your experience, and what makes you unique..."
            className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-none placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="City, Country"
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Website
            </label>
            <input
              type="url"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              placeholder="https://yourwebsite.com"
              className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
            />
          </div>
        </div>
      </div>
    </div>
  )

  const renderSkills = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🎯</span>
        </div>
        <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
          Skills & Expertise
        </h2>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Add your skills to showcase your expertise
        </p>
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
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-3">
        {formData.skills.map((skill: string, index: number) => (
          <span
            key={index}
            className="group flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary rounded-full text-sm font-semibold border border-primary/20 hover:from-primary/30 hover:to-primary/20 hover:scale-105 transition-all duration-200 cursor-pointer"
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
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md overflow-y-auto p-4 scrollbar-hide">
      <div className="min-h-full flex items-start justify-center py-8">
        <div className="w-full max-w-4xl bg-surface-light dark:bg-surface-dark rounded-3xl shadow-2xl border border-border-light/20 dark:border-border-dark/20 flex flex-col" style={{ maxHeight: '90vh' }}>
          {/* Header - Always Visible */}
          <div className="flex-shrink-0 bg-surface-light dark:bg-surface-dark rounded-t-3xl border-b border-border-light/30 dark:border-border-dark/30 p-8">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
                {getStepTitle()}
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-background-light dark:bg-background-dark rounded-full h-2 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
                    style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
                  />
                </div>
                <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark whitespace-nowrap">
                  Step {currentStep} of {TOTAL_STEPS}
                </span>
              </div>
            </div>
          </div>

          {/* Content - Scrollable */}
          <div className="flex-1 overflow-y-auto overscroll-contain p-8 scrollbar-hide" style={{ maxHeight: 'calc(90vh - 200px)' }}>
            {renderStep()}
          </div>

          {/* Footer - Always Visible */}
          <div className="flex-shrink-0 bg-surface-light dark:bg-surface-dark rounded-b-3xl border-t border-border-light/30 dark:border-border-dark/30 p-8">
            <div className="flex justify-between items-center">
              <button
                onClick={handleBack}
                disabled={currentStep === 1}
                className="px-6 py-3 border border-border-light/50 dark:border-border-dark/50 text-text_primary-light dark:text-text_primary-dark rounded-xl hover:bg-background-light dark:hover:bg-background-dark transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <ChevronLeft size={20} />
                Back
              </button>
              <button
                onClick={handleNext}
                disabled={!canProceed() || isSaving}
                className="px-8 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {currentStep === TOTAL_STEPS ? (
                  <>
                    {isSaving ? 'Saving...' : 'Complete Setup'}
                    <Check size={20} />
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

