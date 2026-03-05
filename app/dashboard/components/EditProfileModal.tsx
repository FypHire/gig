'use client'

import React, { useState, useRef, useEffect } from 'react'
import { X, Upload, Plus, Trash2, Camera, Image as ImageIcon, FileText } from 'lucide-react'
import ImageUpload from './ImageUpload'
import CollegeAutocomplete from './CollegeAutocomplete'
import { useUserStore } from '../../stores/userStore'

// Load PDF.js from CDN (avoids all Node.js compatibility issues)
declare global {
  interface Window {
    pdfjsLib: any
  }
}

// Load PDF.js script from CDN
if (typeof window !== 'undefined' && !window.pdfjsLib) {
  const script = document.createElement('script')
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
  script.async = true
  document.head.appendChild(script)

  script.onload = () => {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
    }
  }
}

interface EditProfileModalProps {
  profile: any
  isOpen: boolean
  onClose: () => void
  onSave: (updatedProfile: any) => void
}

export default function EditProfileModal({ profile, isOpen, onClose, onSave }: EditProfileModalProps) {
  const { refreshUser } = useUserStore()
  const [formData, setFormData] = useState(profile)
  const [newSkill, setNewSkill] = useState('')
  const [newProjectSkill, setNewProjectSkill] = useState('')
  const [newExperienceSkill, setNewExperienceSkill] = useState('')
  const [isUploadingResume, setIsUploadingResume] = useState(false)
  const [autoAnalyzeWithAI, setAutoAnalyzeWithAI] = useState(false)
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle')
  const [usernameError, setUsernameError] = useState('')
  const usernameCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const resumeFileInputRef = useRef<HTMLInputElement>(null)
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

  const addExperienceSkill = (skill: string) => {
    if (skill.trim() && !newExperience.skills.includes(skill.trim())) {
      setNewExperience({ ...newExperience, skills: [...newExperience.skills, skill.trim()] })
    }
  }

  const removeExperienceSkill = (skill: string) => {
    setNewExperience({ ...newExperience, skills: newExperience.skills.filter(s => s !== skill) })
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
        projects: [...(formData.projects || []), newProject]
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

  const addProjectSkill = (skill: string) => {
    if (skill.trim() && !newProject.skills.includes(skill.trim())) {
      setNewProject({ ...newProject, skills: [...newProject.skills, skill.trim()] })
    }
  }

  const removeProjectSkill = (skill: string) => {
    setNewProject({ ...newProject, skills: newProject.skills.filter(s => s !== skill) })
  }

  const removeProject = (index: number) => {
    setFormData({
      ...formData,
      projects: (formData.projects || []).filter((_: any, i: number) => i !== index)
    })
  }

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

      // Upload the resume file
      const resumeUrl = await uploadResumeFile(file)
      const newResume = {
        url: resumeUrl,
        uploadedAt: new Date().toISOString(),
        fileName: file.name
      }

      // Update form data with new resume
      const updatedFormData = { ...formData, resumes: [...(formData.resumes || []), newResume] }
      setFormData(updatedFormData)

      // Auto-save the profile with the new resume
      try {
        await onSave(updatedFormData)
        console.log('✅ Resume saved to profile successfully')
      } catch (saveError: any) {
        console.error('❌ Error saving resume to profile:', saveError)
        // Don't throw here - let the user know but continue with AI analysis
        alert(`⚠️ Resume uploaded but failed to save to profile: ${saveError?.message || saveError?.error || 'Unknown error'}\n\nPlease try clicking "Save Changes" manually.`)
      }

      // Show success message
      alert(`✅ Resume uploaded successfully!${autoAnalyzeWithAI ? '\n\n🤖 AI is analyzing your resume and generating your portfolio...\n\nThis may take a few seconds.' : ''}`)

      // Only trigger AI analysis and portfolio generation if opted in
      if (autoAnalyzeWithAI && profile._id) {
        console.log('✅ Profile ID found:', profile._id)

        // Run both analysis and portfolio generation
        Promise.all([
          analyzeResumeInBackground(profile._id, resumeUrl, file),
          generatePortfolioInBackground(profile._id, resumeUrl, file)
        ])
          .then(async ([analysis, portfolio]) => {
            console.log('✅ Resume analysis completed successfully')
            console.log('✅ Portfolio generation completed successfully')
            alert('🎉 AI analysis complete! Your profile and portfolio have been automatically generated from your resume.')
            // Refresh user data from Zustand store instead of page reload
            await refreshUser()
            onClose()
          })
          .catch(err => {
            console.error('❌ Resume processing failed:', err)
            console.error('Error details:', err.message)
            alert('⚠️ Resume uploaded but AI processing failed. You can still use your resume.')
          })
      } else if (autoAnalyzeWithAI && !profile._id) {
        console.error('❌ No profile ID found! Profile:', profile)
        alert('⚠️ Cannot analyze resume: Profile ID not found. Please refresh the page and try again.')
      }
    } catch (error) {
      console.error('Error uploading resume:', error)
      alert('Failed to upload resume. Please try again.')
    } finally {
      setIsUploadingResume(false)
    }
  }

  // Extract text from PDF on client-side using CDN-loaded PDF.js
  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      console.log('📄 Extracting text from PDF on client-side...')

      // Wait for PDF.js to load from CDN
      let attempts = 0
      while (!window.pdfjsLib && attempts < 50) {
        console.log('⏳ Waiting for PDF.js to load from CDN...')
        await new Promise(resolve => setTimeout(resolve, 100))
        attempts++
      }

      if (!window.pdfjsLib) {
        throw new Error('PDF.js failed to load from CDN')
      }

      const arrayBuffer = await file.arrayBuffer()
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise

      console.log('📊 PDF loaded, pages:', pdf.numPages)

      let fullText = ''
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        const pageText = textContent.items.map((item: any) => item.str).join(' ')
        fullText += pageText + '\n'
      }

      console.log('✅ Text extracted, length:', fullText.length)
      console.log('📝 Preview:', fullText.substring(0, 200))

      return fullText
    } catch (error) {
      console.error('❌ PDF extraction failed:', error)
      throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  // Analyze resume in background with AI
  const analyzeResumeInBackground = async (userId: string, resumeUrl: string, file: File) => {
    try {
      console.log('🤖 Starting AI analysis for resume:', file.name)

      // Extract text from PDF on client-side
      let resumeText = ''
      if (file.type === 'application/pdf') {
        resumeText = await extractTextFromPDF(file)
      }

      console.log('📤 Sending request to /api/resume/analyze')
      console.log('📋 User ID:', userId)
      console.log('📝 Text length:', resumeText.length)

      // Send extracted text to AI for analysis
      const response = await fetch('/api/resume/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          resumeText,  // Send extracted text
          resumeUrl: ''  // No need to send URL anymore
        })
      })

      console.log('📥 Response status:', response.status)

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }))
        console.error('❌ API Error:', error)
        throw new Error(error.error || 'Analysis failed')
      }

      const data = await response.json()
      console.log('✅ AI Analysis Result:', data)

      return data.analysis
    } catch (error) {
      console.error('❌ Background analysis error:', error)
      throw error
    }
  }

  // Generate portfolio in background with AI
  const generatePortfolioInBackground = async (userId: string, resumeUrl: string, file: File) => {
    try {
      console.log('🎨 Starting portfolio generation for resume:', file.name)

      // Extract text from PDF on client-side
      let resumeText = ''
      if (file.type === 'application/pdf') {
        resumeText = await extractTextFromPDF(file)
      }

      console.log('📤 Sending request to /api/resume/generate-portfolio')
      console.log('📋 User ID:', userId)
      console.log('📝 Text length:', resumeText.length)

      // Send extracted text to AI for portfolio generation
      const response = await fetch('/api/resume/generate-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          resumeText,
          resumeUrl: ''
        })
      })

      console.log('📥 Response status:', response.status)

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }))
        console.error('❌ API Error:', error)
        throw new Error(error.error || 'Portfolio generation failed')
      }

      const data = await response.json()
      console.log('✅ Portfolio Generation Result:', data)

      return data.portfolio
    } catch (error) {
      console.error('❌ Portfolio generation error:', error)
      throw error
    }
  }

  const uploadResumeFile = async (file: File): Promise<string> => {
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Upload failed")
      }

      const result = await response.json()
      return result.url
    } catch (error: any) {
      console.error("Error uploading resume to Cloudinary:", error)
      throw error
    }
  }

  const handleRemoveResume = (index: number) => {
    const updatedResumes = (formData.resumes || []).filter((_: any, i: number) => i !== index)
    setFormData({ ...formData, resumes: updatedResumes })
    if (resumeFileInputRef.current) {
      resumeFileInputRef.current.value = ''
    }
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
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-8 border border-border-light/20 dark:border-border-dark/20 shadow-lg">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center shadow-lg">
                <Camera size={24} className="text-primary" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">Profile Images</h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm">Upload your profile picture and banner to personalize your profile</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-[500px]">
              {/* Profile Picture Upload */}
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

              {/* Banner Image Upload */}
              <div className="space-y-4">
                <div className="text-center">
                  <label className="block text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                    Banner Image
                  </label>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-4">
                    A wide banner image for your profile header
                  </p>
                </div>
                <div className="w-full">
                  <ImageUpload
                    currentImage={formData.bannerImage}
                    onImageChange={(imageUrl) => setFormData({ ...formData, bannerImage: imageUrl })}
                    type="banner"
                    className="w-full"
                  />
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
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark text-sm font-medium">@</span>
                  <input
                    type="text"
                    value={formData.username || ''}
                    onChange={(e) => {
                      const val = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
                      setFormData({ ...formData, username: val })
                      setUsernameStatus('idle')
                      setUsernameError('')

                      if (usernameCheckTimeoutRef.current) clearTimeout(usernameCheckTimeoutRef.current)
                      if (!val || val === profile.username) { setUsernameStatus('idle'); return }

                      usernameCheckTimeoutRef.current = setTimeout(async () => {
                        setUsernameStatus('checking')
                        try {
                          const res = await fetch(`/api/users/check-username?username=${val}&userId=${profile._id}`)
                          const data = await res.json()
                          if (data.error && !data.available) {
                            setUsernameStatus('invalid')
                            setUsernameError(data.error)
                          } else {
                            setUsernameStatus(data.available ? 'available' : 'taken')
                            setUsernameError(data.available ? '' : 'This username is already taken')
                          }
                        } catch {
                          setUsernameStatus('idle')
                        }
                      }, 500)
                    }}
                    className={`w-full pl-8 pr-10 py-3 bg-background-light dark:bg-background-dark border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark ${usernameStatus === 'available' ? 'border-green-500 focus:ring-green-500/30'
                      : usernameStatus === 'taken' || usernameStatus === 'invalid' ? 'border-red-500 focus:ring-red-500/30'
                        : 'border-border-light/50 dark:border-border-dark/50 focus:ring-primary/50 focus:border-primary'
                      }`}
                    placeholder="your_handle"
                    maxLength={30}
                  />
                  {/* Status icon */}
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    {usernameStatus === 'checking' && <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin inline-block" />}
                    {usernameStatus === 'available' && <span className="text-green-500 text-sm">✓</span>}
                    {(usernameStatus === 'taken' || usernameStatus === 'invalid') && <span className="text-red-500 text-sm">✗</span>}
                  </span>
                </div>
                {usernameError && (
                  <p className="text-xs text-red-500 mt-1">{usernameError}</p>
                )}
                {usernameStatus === 'available' && (
                  <p className="text-xs text-green-500 mt-1">Username is available!</p>
                )}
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

          {/* Resume Upload */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <FileText className="text-primary" size={20} />
              </div>
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Resume</h3>
            </div>

            {/* AI Auto-Analyze Toggle */}
            <div className="mb-4 flex items-center justify-between p-3 bg-primary/5 dark:bg-primary/10 rounded-xl border border-primary/20">
              <div className="flex-1">
                <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">Auto-analyze with AI</p>
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">When enabled, AI will automatically extract your skills, experience, and education from your resume</p>
              </div>
              <button
                type="button"
                onClick={() => setAutoAnalyzeWithAI(!autoAnalyzeWithAI)}
                className={`relative ml-3 inline-flex h-6 w-11 items-center rounded-full transition-colors ${autoAnalyzeWithAI ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${autoAnalyzeWithAI ? 'translate-x-6' : 'translate-x-1'
                    }`}
                />
              </button>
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
                <div className="space-y-3 mb-4">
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
                              {' · '}
                              <span className={resume.isPublic !== false ? 'text-green-500' : 'text-yellow-500'}>
                                {resume.isPublic !== false ? 'Public' : 'Private'}
                              </span>
                            </p>
                            {resume.url && (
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
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const updatedResumes = [...(formData.resumes || [])]
                              updatedResumes[index] = { ...updatedResumes[index], isPublic: !(resume.isPublic !== false) }
                              setFormData({ ...formData, resumes: updatedResumes })
                            }}
                            className={`px-2 py-1 text-xs rounded-lg border transition-colors ${resume.isPublic !== false
                              ? 'border-green-500/50 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'
                              : 'border-yellow-500/50 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                              }`}
                            title={resume.isPublic !== false ? 'Make private' : 'Make public'}
                          >
                            {resume.isPublic !== false ? '🌐' : '🔒'}
                          </button>
                          <button
                            onClick={() => handleRemoveResume(index)}
                            className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Generate Portfolio Button */}
                  <button
                    onClick={async () => {
                      if (!profile._id || !formData.resumes || formData.resumes.length === 0) {
                        alert('Please upload a resume first')
                        return
                      }

                      const confirmed = confirm('🤖 Generate your portfolio automatically from your resume?\n\nThis will populate your Projects, Experience, and Education sections.')
                      if (!confirmed) return

                      try {
                        setIsUploadingResume(true)
                        const latestResume = formData.resumes[formData.resumes.length - 1]

                        // Extract text from PDF
                        let resumeText = ''
                        if (latestResume.url.startsWith('data:application/pdf')) {
                          const base64Data = latestResume.url.split(',')[1]
                          const response = await fetch(latestResume.url)
                          const blob = await response.blob()
                          const file = new File([blob], latestResume.fileName || 'resume.pdf', { type: 'application/pdf' })
                          resumeText = await extractTextFromPDF(file)
                        }

                        // Generate portfolio
                        const portfolioResponse = await fetch('/api/resume/generate-portfolio', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            userId: profile._id,
                            resumeText,
                            resumeUrl: latestResume.url
                          })
                        })

                        if (!portfolioResponse.ok) {
                          const err = await portfolioResponse
                            .json()
                            .catch(() => ({ error: 'Portfolio generation failed' }))
                          throw new Error(err.details || err.error || 'Portfolio generation failed')
                        }

                        const data = await portfolioResponse.json()
                        alert('🎉 Portfolio generated successfully!')
                        // Refresh user data from Zustand store instead of page reload
                        await refreshUser()
                        onClose()
                      } catch (error) {
                        console.error('Portfolio generation error:', error)
                        alert(`❌ Failed to generate portfolio.\n\n${error instanceof Error ? error.message : 'Please try again.'}`)
                      } finally {
                        setIsUploadingResume(false)
                      }
                    }}
                    disabled={isUploadingResume}
                    className="w-full px-4 py-3 bg-gradient-to-r from-primary to-primary/80 text-black font-semibold rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span>🤖</span>
                    <span>{isUploadingResume ? 'Generating...' : 'Generate Portfolio from Resume'}</span>
                  </button>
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
                  <strong className="text-text_primary-light dark:text-text_primary-dark">Tip:</strong> Upload your resume and AI will automatically analyze it to enhance your profile with skills and professional summary.
                </p>
              </div>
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
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-6">Experience</h3>
            <div className="space-y-4 mb-6">
              {formData.experience.map((exp: any, index: number) => (
                <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{exp.title}</h4>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">{exp.company} • {exp.employmentType}</p>
                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
                        {exp.startMonth && exp.startYear && `${exp.startMonth} ${exp.startYear}`} - {exp.isCurrentlyWorking ? 'Present' : (exp.endMonth && exp.endYear ? `${exp.endMonth} ${exp.endYear}` : '')}
                      </p>
                      {exp.description && <p className="text-sm text-text_primary-light dark:text-text_primary-dark mt-1">{exp.description}</p>}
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
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newExperience.title}
                  onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })}
                  placeholder="Ex: Retail Sales Manager"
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
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  Company or organization <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newExperience.company}
                  onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                  placeholder="Ex: Microsoft"
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                />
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
                    Start date <span className="text-red-500">*</span>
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
                    End date <span className="text-red-500">*</span>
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
                  Location
                </label>
                <input
                  type="text"
                  value={newExperience.location}
                  onChange={(e) => setNewExperience({ ...newExperience, location: e.target.value })}
                  placeholder="Ex: London, United Kingdom"
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  Location type
                </label>
                <select
                  value={newExperience.locationType}
                  onChange={(e) => setNewExperience({ ...newExperience, locationType: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                >
                  <option value="">Please select</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">Pick a location type (ex: remote)</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  Description
                </label>
                <textarea
                  value={newExperience.description}
                  onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                  placeholder="List your major duties and successes, highlighting specific projects"
                  rows={6}
                  maxLength={2000}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark resize-y placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                />
                <div className="text-right text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
                  {newExperience.description.length}/2,000
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  Profile headline
                </label>
                <input
                  type="text"
                  value={newExperience.profileHeadline}
                  onChange={(e) => setNewExperience({ ...newExperience, profileHeadline: e.target.value })}
                  placeholder="Profile headline"
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                />
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">Appears below your name at the top of the profile</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  Where did you find this job?
                </label>
                <select
                  value={newExperience.jobSource}
                  onChange={(e) => setNewExperience({ ...newExperience, jobSource: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                >
                  <option value="">Please select</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Company Website">Company Website</option>
                  <option value="Job Board">Job Board</option>
                  <option value="Referral">Referral</option>
                  <option value="Other">Other</option>
                </select>
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">This information will be used to improve LinkedIn's job search experience.</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  Skills
                </label>
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">We recommend adding your top 5 used in this role. They'll also appear in your Skills section.</p>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newExperienceSkill}
                    onChange={(e) => setNewExperienceSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addExperienceSkill(newExperienceSkill), setNewExperienceSkill(''))}
                    placeholder="Add a skill"
                    className="flex-1 px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark"
                  />
                  <button
                    type="button"
                    onClick={() => { addExperienceSkill(newExperienceSkill); setNewExperienceSkill('') }}
                    className="px-4 py-3 border border-primary text-primary rounded-xl hover:bg-primary/10 transition-all duration-200 font-medium flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Add skill
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {newExperience.skills.map((skill, idx) => (
                    <span key={idx} className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium flex items-center gap-2">
                      {skill}
                      <button onClick={() => removeExperienceSkill(skill)} className="hover:text-primary/70">
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  Media
                </label>
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">
                  Add media like images, documents, sites or presentations. <a href="#" className="text-primary hover:underline">Learn more about media file types supported</a>
                </p>
                <button
                  type="button"
                  className="px-4 py-3 border border-primary text-primary rounded-xl hover:bg-primary/10 transition-all duration-200 font-medium flex items-center gap-2"
                >
                  <Plus size={16} />
                  Add media
                </button>
              </div>
            </div>
            <button
              onClick={addExperience}
              className="mt-4 px-6 py-3 bg-gradient-to-r from-accent to-accent/90 text-black rounded-xl hover:from-accent/90 hover:to-accent transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105"
            >
              Add Experience
            </button>
          </div>

          {/* Education */}
          <div className="bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl p-6 border border-border-light/20 dark:border-border-dark/20">
            <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-6">Education</h3>
            <div className="space-y-4 mb-6">
              {formData.education.map((edu: any, index: number) => (
                <div key={index} className="p-4 bg-background-light dark:bg-background-dark rounded-lg border border-border-light dark:border-border-dark">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{edu.degree || 'Degree'}</h4>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">{edu.school} • {edu.fieldOfStudy}</p>
                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
                        {edu.startMonth && edu.startYear && `${edu.startMonth} ${edu.startYear}`} - {edu.endMonth && edu.endYear ? `${edu.endMonth} ${edu.endYear}` : 'Present'}
                        {edu.grade && ` • Grade: ${edu.grade}`}
                      </p>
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
                <CollegeAutocomplete
                  value={newEducation.school}
                  onChange={(value) => setNewEducation({ ...newEducation, school: value })}
                  placeholder="Ex: Boston University"
                  className="w-full"
                />
              </div>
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
              className="mt-4 px-6 py-3 bg-gradient-to-r from-accent to-accent/90 text-black rounded-xl hover:from-accent/90 hover:to-accent transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105"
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
              <div className="flex justify-end">
                <button
                  onClick={addContribution}
                  className="px-4 py-2 bg-accent text-black rounded-lg hover:bg-accent/90 transition-colors font-medium"
                >
                  Add Contribution
                </button>
              </div>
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
                      {project.skills && project.skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2">
                          {project.skills.map((skill: string, idx: number) => (
                            <span key={idx} className="px-2 py-1 bg-primary/20 text-primary rounded-full text-xs font-medium">{skill}</span>
                          ))}
                        </div>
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
                  rows={6}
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
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">We recommend adding your top 5 used in this project. They'll also appear in your Skills section.</p>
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
                  Media
                </label>
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">
                  Add media like images, documents, sites or presentations. <a href="#" className="text-primary hover:underline">Learn more about media file types supported</a>
                </p>
                <button
                  type="button"
                  className="px-4 py-3 border border-primary text-primary rounded-xl hover:bg-primary/10 transition-all duration-200 font-medium flex items-center gap-2"
                >
                  <Plus size={16} />
                  Add media
                </button>
              </div>
              <div className="border-t border-border-light/50 dark:border-border-dark/50 pt-4 mt-4">
                <h4 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">Additional details</h4>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="currentlyWorkingProject"
                      checked={newProject.isCurrentlyWorking}
                      onChange={(e) => setNewProject({ ...newProject, isCurrentlyWorking: e.target.checked })}
                      className="w-4 h-4 rounded border-border-light dark:border-border-dark focus:ring-2 focus:ring-primary"
                    />
                    <label htmlFor="currentlyWorkingProject" className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
                      I am currently working on this project
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                        Start date
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newProject.startMonth}
                          onChange={(e) => setNewProject({ ...newProject, startMonth: e.target.value })}
                          className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                        >
                          <option value="">Month</option>
                          {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(month => (
                            <option key={month} value={month}>{month}</option>
                          ))}
                        </select>
                        <select
                          value={newProject.startYear}
                          onChange={(e) => setNewProject({ ...newProject, startYear: e.target.value })}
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
                          value={newProject.endMonth}
                          onChange={(e) => setNewProject({ ...newProject, endMonth: e.target.value })}
                          className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                        >
                          <option value="">Month</option>
                          {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(month => (
                            <option key={month} value={month}>{month}</option>
                          ))}
                        </select>
                        <select
                          value={newProject.endYear}
                          onChange={(e) => setNewProject({ ...newProject, endYear: e.target.value })}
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
                      Contributors
                    </label>
                    <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">Add connections who contributed to the project.</p>
                    <button
                      type="button"
                      className="px-4 py-3 border border-primary text-primary rounded-xl hover:bg-primary/10 transition-all duration-200 font-medium flex items-center gap-2"
                    >
                      <Plus size={16} />
                      Add contributor
                    </button>
                    {newProject.contributors && newProject.contributors.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {newProject.contributors.map((contributor: string, idx: number) => (
                          <span key={idx} className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium">{contributor}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                      Associated with
                    </label>
                    <select
                      value={newProject.associatedWith}
                      onChange={(e) => setNewProject({ ...newProject, associatedWith: e.target.value })}
                      className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-text_primary-light dark:text-text_primary-dark"
                    >
                      <option value="">Please select</option>
                      <option value="School">School</option>
                      <option value="Company">Company</option>
                      <option value="Organization">Organization</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={addProject}
              className="mt-4 px-6 py-3 bg-gradient-to-r from-accent to-accent/90 text-black rounded-xl hover:from-accent/90 hover:to-accent transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105"
            >
              Add Project
            </button>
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