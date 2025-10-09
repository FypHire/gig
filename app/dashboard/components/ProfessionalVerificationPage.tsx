'use client'

import React, { useState } from 'react'
import { ArrowLeft, ArrowRight, Building, Globe, User, Mail, FileText, CheckCircle, AlertCircle, Shield } from 'lucide-react'
import { ProfessionalDetails } from '../../types/user'

interface ProfessionalVerificationPageProps {
  onBack: () => void
  onSubmit: (details: ProfessionalDetails) => void
}

export default function ProfessionalVerificationPage({ onBack, onSubmit }: ProfessionalVerificationPageProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    companyName: '',
    companyWebsite: '',
    designation: '',
    companyEmail: '',
    proofLink: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const steps = [
    {
      number: 1,
      title: 'Company Information',
      description: 'Tell us about your company',
      icon: Building
    },
    {
      number: 2,
      title: 'Your Role',
      description: 'Your position and contact details',
      icon: User
    },
    {
      number: 3,
      title: 'Verification',
      description: 'Provide business proof',
      icon: Shield
    }
  ]

  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {}
    
    if (step === 1) {
      if (!formData.companyName.trim()) {
        newErrors.companyName = 'Company name is required'
      }
      if (formData.companyWebsite && !isValidUrl(formData.companyWebsite)) {
        newErrors.companyWebsite = 'Please enter a valid website URL'
      }
    }
    
    if (step === 2) {
      if (!formData.designation.trim()) {
        newErrors.designation = 'Your role/designation is required'
      }
    }
    
    if (step === 3) {
      if (!formData.proofLink.trim()) {
        newErrors.proofLink = 'Business proof is required'
      } else if (!isValidUrl(formData.proofLink)) {
        newErrors.proofLink = 'Please enter a valid proof link'
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const isValidUrl = (url: string) => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async () => {
    if (!validateStep(3)) return
    
    setIsSubmitting(true)
    
    try {
      const professionalDetails: ProfessionalDetails = {
        companyName: formData.companyName,
        companyWebsite: formData.companyWebsite || undefined,
        designation: formData.designation,
        companyEmail: formData.companyEmail || undefined,
        proofLink: formData.proofLink,
        status: 'pending',
        submittedAt: new Date().toISOString()
      }
      
      await onSubmit(professionalDetails)
    } catch (error) {
      console.error('Error submitting verification:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                <Building size={16} />
                Company Name *
              </label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  errors.companyName
                    ? 'border-danger bg-danger/5'
                    : 'border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark'
                } text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary`}
                placeholder="Enter your company name"
              />
              {errors.companyName && (
                <p className="flex items-center gap-1 mt-1 text-sm text-danger">
                  <AlertCircle size={14} />
                  {errors.companyName}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                <Globe size={16} />
                Company Website
              </label>
              <input
                type="url"
                value={formData.companyWebsite}
                onChange={(e) => handleInputChange('companyWebsite', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  errors.companyWebsite
                    ? 'border-danger bg-danger/5'
                    : 'border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark'
                } text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary`}
                placeholder="https://yourcompany.com"
              />
              {errors.companyWebsite && (
                <p className="flex items-center gap-1 mt-1 text-sm text-danger">
                  <AlertCircle size={14} />
                  {errors.companyWebsite}
                </p>
              )}
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                <User size={16} />
                Your Role/Designation *
              </label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) => handleInputChange('designation', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  errors.designation
                    ? 'border-danger bg-danger/5'
                    : 'border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark'
                } text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary`}
                placeholder="e.g., HR Manager, CTO, Founder"
              />
              {errors.designation && (
                <p className="flex items-center gap-1 mt-1 text-sm text-danger">
                  <AlertCircle size={14} />
                  {errors.designation}
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                <Mail size={16} />
                Company Email
              </label>
              <input
                type="email"
                value={formData.companyEmail}
                onChange={(e) => handleInputChange('companyEmail', e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                placeholder="your.email@company.com"
              />
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                <FileText size={16} />
                Business Proof *
              </label>
              <input
                type="url"
                value={formData.proofLink}
                onChange={(e) => handleInputChange('proofLink', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  errors.proofLink
                    ? 'border-danger bg-danger/5'
                    : 'border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark'
                } text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary`}
                placeholder="LinkedIn company page, company website, or other proof"
              />
              {errors.proofLink && (
                <p className="flex items-center gap-1 mt-1 text-sm text-danger">
                  <AlertCircle size={14} />
                  {errors.proofLink}
                </p>
              )}
              <p className="mt-2 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                Provide a link to your company's LinkedIn page, website, or other business verification
              </p>
            </div>

            {/* Summary */}
            <div className="p-4 bg-primary/5 dark:bg-primary/10 rounded-lg border border-primary/20">
              <h4 className="font-medium text-text_primary-light dark:text-text_primary-dark mb-3">Verification Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-text_secondary-light dark:text-text_secondary-dark">Company:</span>
                  <span className="text-text_primary-light dark:text-text_primary-dark">{formData.companyName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text_secondary-light dark:text-text_secondary-dark">Your Role:</span>
                  <span className="text-text_primary-light dark:text-text_primary-dark">{formData.designation}</span>
                </div>
                {formData.companyWebsite && (
                  <div className="flex justify-between">
                    <span className="text-text_secondary-light dark:text-text_secondary-dark">Website:</span>
                    <span className="text-text_primary-light dark:text-text_primary-dark">{formData.companyWebsite}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors mb-6"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Shield className="text-primary" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
                Switch to Professional Account
              </h1>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Verify your professional identity to post jobs and opportunities
              </p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon
              const isActive = currentStep === step.number
              const isCompleted = currentStep > step.number
              
              return (
                <div key={step.number} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${
                      isCompleted
                        ? 'bg-primary border-primary text-black'
                        : isActive
                        ? 'bg-primary border-primary text-black'
                        : 'bg-background-light dark:bg-background-dark border-border-light dark:border-border-dark text-text_secondary-light dark:text-text_secondary-dark'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle size={20} />
                      ) : (
                        <Icon size={20} />
                      )}
                    </div>
                    <div className="mt-2 text-center">
                      <p className={`text-sm font-medium ${
                        isActive || isCompleted
                          ? 'text-text_primary-light dark:text-text_primary-dark'
                          : 'text-text_secondary-light dark:text-text_secondary-dark'
                      }`}>
                        {step.title}
                      </p>
                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-4 ${
                      currentStep > step.number
                        ? 'bg-primary'
                        : 'bg-border-light dark:bg-border-dark'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
              Step {currentStep}: {steps[currentStep - 1].title}
            </h2>
            <p className="text-text_secondary-light dark:text-text_secondary-dark">
              {steps[currentStep - 1].description}
            </p>
          </div>

          {renderStepContent()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-border-light dark:border-border-dark">
            <button
              onClick={currentStep === 1 ? onBack : handlePrevious}
              className="flex items-center gap-2 px-6 py-3 rounded-lg border border-border-light dark:border-border-dark text-text_primary-light dark:text-text_primary-dark hover:bg-surface-light dark:hover:bg-surface-dark transition-colors font-medium"
            >
              <ArrowLeft size={18} />
              {currentStep === 1 ? 'Cancel' : 'Previous'}
            </button>

            {currentStep < 3 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Next
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle size={18} />
                    Submit for Review
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-primary/5 dark:bg-primary/10 rounded-lg border border-primary/20">
          <div className="flex items-start gap-3">
            <CheckCircle className="text-primary flex-shrink-0 mt-0.5" size={16} />
            <div className="text-sm text-text_primary-light dark:text-text_primary-dark">
              <p className="font-medium mb-1">What happens next?</p>
              <ul className="space-y-1 text-text_secondary-light dark:text-text_secondary-dark">
                <li>• Your application will be reviewed by our admin team</li>
                <li>• You'll receive an email notification once approved</li>
                <li>• Once verified, you can post jobs and manage applicants</li>
                <li>• You can switch back to a regular account anytime</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
