'use client'

import React, { useState, useEffect } from 'react'
import { Building, Globe, FileText, Edit3, Save, X, Mail, User, CheckCircle, Loader2 } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'
import { professionalApi } from '../../utils/api'
import { useModal } from '../../contexts/ModalContext'
import { useToast } from '../../components/Toaster'
import TeamTab from './team/TeamTab'

interface CompanyProfileProps {
  onPostNewJob?: () => void
}

export default function CompanyProfile({ onPostNewJob }: CompanyProfileProps) {
  const { user, professionalDetails, updateUser, currentOrganization, organizations } = useUser()
  
  const [company, setCompany] = useState({
    companyName: '',
    website: '',
    description: '',
    logoUrl: '',
    designation: '',
    companyEmail: ''
  })

  // Store fresh professional details from API
  const [freshProfessionalDetails, setFreshProfessionalDetails] = useState<any>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { showSuccess, showError } = useModal()
  const { addToast } = useToast()

  // Show login prompt if user is not logged in
  if (!user) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Building size={40} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
            Please Login
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            You need to be logged in to access your company profile and organization settings.
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            Go to Login Page
          </button>
        </div>
      </div>
    )
  }


  // Fetch professional details from database
  useEffect(() => {
    const fetchProfessionalDetails = async () => {
      if (!user?._id) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await professionalApi.getProfessionalDetails(user._id)
        
        if (response.success && response.professionalDetails) {
          const details = response.professionalDetails
          
          // Debug: Log the full response to see what's being returned
          console.log('CompanyProfile - Full API response:', response)
          console.log('CompanyProfile - Professional details:', details)
          console.log('CompanyProfile - Organization ID:', details.organizationId)
          console.log('CompanyProfile - Organization Status:', details.organizationStatus)
          
          // Store fresh professional details including organizationId
          setFreshProfessionalDetails(details)
          
          setCompany({
            companyName: details.companyName || '',
            website: details.companyWebsite || '',
            description: details.description || '',
            logoUrl: '', // This can be added later
            designation: details.designation || '',
            companyEmail: details.companyEmail || ''
          })
          
          // If user has an organization, show success message
          if (details.organizationId && details.organizationStatus === 'active') {
            console.log('User has active organization:', details.organizationId)
          }
        } else {
          // Fallback to context data if API fails
          if (professionalDetails) {
            setFreshProfessionalDetails(professionalDetails)
            setCompany({
              companyName: professionalDetails.companyName || '',
              website: professionalDetails.companyWebsite || '',
              description: professionalDetails.description || '',
              logoUrl: '',
              designation: professionalDetails.designation || '',
              companyEmail: professionalDetails.companyEmail || ''
            })
          }
        }
      } catch (error) {
        console.error('Error fetching professional details:', error)
        // Fallback to context data
        if (professionalDetails) {
          setFreshProfessionalDetails(professionalDetails)
          setCompany({
            companyName: professionalDetails.companyName || '',
            website: professionalDetails.companyWebsite || '',
            description: professionalDetails.description || '',
            logoUrl: '',
            designation: professionalDetails.designation || '',
            companyEmail: professionalDetails.companyEmail || ''
          })
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProfessionalDetails()
  }, [user?._id, professionalDetails])

  const handleSave = async () => {
    if (!user?._id) {
      alert('User not found. Please try again.')
      return
    }

    try {
      setSaving(true)
      
      // Update professional details via API
      await professionalApi.updateProfessionalDetails(user._id, {
        companyName: company.companyName,
        companyWebsite: company.website,
        designation: company.designation,
        companyEmail: company.companyEmail,
        description: company.description
      })
      
      // Also update local context
      await updateUser({
        professionalDetails: {
          ...professionalDetails,
          companyName: company.companyName,
          companyWebsite: company.website,
          designation: company.designation,
          companyEmail: company.companyEmail,
          description: company.description,
          // Keep existing fields like status, submittedAt, etc.
          status: professionalDetails?.status || 'pending',
          submittedAt: professionalDetails?.submittedAt || new Date().toISOString(),
          reviewedAt: professionalDetails?.reviewedAt,
          reviewedBy: professionalDetails?.reviewedBy,
          proofLink: professionalDetails?.proofLink
        }
      })
      
      setIsEditing(false)
      showSuccess('Organization profile saved successfully!')
      addToast({
        type: 'success',
        title: 'Profile Saved',
        message: 'Your organization profile has been updated successfully.'
      })
    } catch (error) {
      console.error('Error saving company profile:', error)
      showError('Failed to save organization profile. Please try again.')
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: 'There was an error saving your profile. Please try again.'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleCancel = () => {
    setIsEditing(false)
    // TODO: Reset to original values
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex items-center gap-3">
            <Loader2 size={24} className="animate-spin text-primary" />
            <span className="text-text_primary-light dark:text-text_primary-dark">Loading organization profile...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Building size={28} className="text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">Organization Profile</h1>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">Manage your organization information and job postings</p>
            </div>
          </div>
          {!isEditing && (
            <button onClick={handleEdit} className="btn-primary flex items-center gap-2">
              <Edit3 size={16} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-8">
          {/* Company Information Form */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6">
            <div className="flex items-center gap-2 mb-6">
              <FileText size={20} className="text-primary" />
              <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark">Organization Information</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Organization Name *
                </label>
                <input
                  type="text"
                  value={company.companyName}
                  onChange={(e) => setCompany({ ...company, companyName: e.target.value })}
                  className="input-field"
                  placeholder="Enter organization name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Your Designation *
                </label>
                <input
                  type="text"
                  value={company.designation}
                  onChange={(e) => setCompany({ ...company, designation: e.target.value })}
                  className="input-field"
                  placeholder="e.g., HR Manager, CTO, Founder"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Organization Email
                </label>
                <input
                  type="email"
                  value={company.companyEmail}
                  onChange={(e) => setCompany({ ...company, companyEmail: e.target.value })}
                  className="input-field"
                  placeholder="your.email@organization.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Website
                </label>
                <input
                  type="url"
                  value={company.website}
                  onChange={(e) => setCompany({ ...company, website: e.target.value })}
                  className="input-field"
                  placeholder="https://yourcompany.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={company.logoUrl}
                  onChange={(e) => setCompany({ ...company, logoUrl: e.target.value })}
                  className="input-field"
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Organization Description
                </label>
                <textarea
                  value={company.description}
                  onChange={(e) => setCompany({ ...company, description: e.target.value })}
                  className="input-field"
                  rows={4}
                  placeholder="Tell us about your organization..."
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4">
            <button onClick={handleCancel} className="btn-secondary flex items-center gap-2">
              <X size={16} />
              Cancel
            </button>
            <button 
              onClick={handleSave} 
              disabled={saving}
              className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
        ) : (
          <div className="space-y-8">
            {/* Company Overview Card */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8">
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 bg-primary/10 rounded-2xl flex items-center justify-center border-2 border-primary/20">
                  {company.logoUrl ? (
                    <img 
                      src={company.logoUrl} 
                      alt="Company Logo" 
                      className="w-20 h-20 object-contain rounded-xl"
                    />
                  ) : (
                    <span className="text-primary font-bold text-3xl">
                      {company.companyName.charAt(0) || 'C'}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                      {currentOrganization?.name || company.companyName || 'Your Organization Name'}
                    </h2>
                    {professionalDetails?.status === 'approved' && (
                      <div className="flex items-center gap-1 px-2 py-1 bg-green-500/10 rounded-full">
                        <CheckCircle size={14} className="text-green-500" />
                        <span className="text-xs font-medium text-green-500">Verified</span>
                      </div>
                    )}
                    {currentOrganization && (
                      <div className="flex items-center gap-1 px-2 py-1 bg-blue-500/10 rounded-full">
                        <span className="text-xs font-medium text-blue-500">
                          {currentOrganization.role}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {company.designation && (
                    <div className="flex items-center gap-2 mb-3">
                      <User size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <span className="text-text_secondary-light dark:text-text_secondary-dark font-medium">
                        {company.designation}
                      </span>
                    </div>
                  )}
                  
                  {company.website && (
                    <div className="flex items-center gap-2 mb-3">
                      <Globe size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <a 
                        href={company.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80 text-sm font-medium"
                      >
                        {company.website}
                      </a>
                    </div>
                  )}
                  
                  {company.companyEmail && (
                    <div className="flex items-center gap-2 mb-4">
                      <Mail size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                        {company.companyEmail}
                      </span>
                    </div>
                  )}
                  
                  {company.description && (
                    <p className="text-text_secondary-light dark:text-text_secondary-dark leading-relaxed">
                      {company.description}
                    </p>
                  )}
                  
                  {!company.description && (
                    <p className="text-text_secondary-light dark:text-text_secondary-dark italic">
                      Add an organization description to tell people more about your organization.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Team Management Section */}
            <TeamTab 
              workspace={{
                orgId: currentOrganization?.orgId || (freshProfessionalDetails as any)?.organizationId || (professionalDetails as any)?.organizationId,
                currentUserId: user?._id
              }}
              onOrganizationCreated={() => {
                // Refresh the page to get updated professional details
                window.location.reload();
              }}
            />
            
          </div>
        )}
    </div>
  )
}
