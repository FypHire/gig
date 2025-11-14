'use client'

import React, { useState, useEffect } from 'react'
import { Building, Globe, FileText, Edit3, Save, X, Mail, User, CheckCircle, Loader2, MessageSquare, Package, Users, Plus, Image as ImageIcon, Camera, MapPin, Briefcase, Calendar } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'
import { professionalApi } from '../../utils/api'
import { useModal } from '../../contexts/ModalContext'
import { useToast } from '../../components/Toaster'
import TeamTab from './team/TeamTab'
import ImageUpload from './ImageUpload'
import PostModal from './PostModal'
import { postsApi } from '../../utils/api'

interface CompanyProfileProps {
  onPostNewJob?: () => void
}

type TabType = 'about' | 'posts' | 'products' | 'team' | 'chats'

export default function CompanyProfile({ onPostNewJob }: CompanyProfileProps) {
  const { user, professionalDetails, updateUser, currentOrganization, organizations } = useUser()
  
  const [activeTab, setActiveTab] = useState<TabType>('about')
  const [organization, setOrganization] = useState<any>(null)
  const [organizationPosts, setOrganizationPosts] = useState<any[]>([])
  const [organizationProducts, setOrganizationProducts] = useState<any[]>([])
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [isProductModalOpen, setIsProductModalOpen] = useState(false)
  
  const [company, setCompany] = useState({
    companyName: '',
    website: '',
    description: '',
    logoUrl: '',
    designation: '',
    companyEmail: '',
    location: '',
    industry: '',
    companySize: '',
    foundedYear: ''
  })

  // Store fresh professional details from API
  const [freshProfessionalDetails, setFreshProfessionalDetails] = useState<any>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadingPosts, setLoadingPosts] = useState(false)
  const [loadingProducts, setLoadingProducts] = useState(false)
  const { showSuccess, showError } = useModal()
  const { addToast } = useToast()

  // Get organization ID
  const organizationId = currentOrganization?.orgId || (freshProfessionalDetails as any)?.organizationId || (professionalDetails as any)?.organizationId

  // Fetch organization profile data
  useEffect(() => {
    const fetchOrganizationData = async () => {
      if (!organizationId) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch(`/api/organizations/${organizationId}/profile`)
        if (response.ok) {
          const data = await response.json()
          if (data.success && data.organization) {
            setOrganization(data.organization)
            setCompany({
              companyName: data.organization.name || '',
              website: data.organization.website || '',
              description: data.organization.about || '',
              logoUrl: data.organization.profilePicture || '',
              designation: professionalDetails?.designation || '',
              companyEmail: data.organization.email || '',
              location: data.organization.location || '',
              industry: data.organization.industry || '',
              companySize: data.organization.companySize || '',
              foundedYear: data.organization.foundedYear?.toString() || ''
            })
          }
        }
      } catch (error) {
        console.error('Error fetching organization data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (organizationId) {
      fetchOrganizationData()
    }
  }, [organizationId, professionalDetails])

  // Fetch organization posts
  useEffect(() => {
    const fetchPosts = async () => {
      if (!organizationId || activeTab !== 'posts') return

      try {
        setLoadingPosts(true)
        const response = await fetch(`/api/organizations/${organizationId}/posts`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setOrganizationPosts(data.posts || [])
          }
        }
      } catch (error) {
        console.error('Error fetching organization posts:', error)
      } finally {
        setLoadingPosts(false)
      }
    }

    fetchPosts()
  }, [organizationId, activeTab])

  // Fetch organization products
  useEffect(() => {
    const fetchProducts = async () => {
      if (!organizationId || activeTab !== 'products') return

      try {
        setLoadingProducts(true)
        const response = await fetch(`/api/organizations/${organizationId}/products`)
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setOrganizationProducts(data.products || [])
          }
        }
      } catch (error) {
        console.error('Error fetching organization products:', error)
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchProducts()
  }, [organizationId, activeTab])

  // Fetch professional details from database
  useEffect(() => {
    const fetchProfessionalDetails = async () => {
      if (!user?._id) {
        setLoading(false)
        return
      }

      try {
        const response = await professionalApi.getProfessionalDetails(user._id)
        
        if (response.success && response.professionalDetails) {
          const details = response.professionalDetails
          setFreshProfessionalDetails(details)
          
          if (!organization) {
            setCompany({
              companyName: details.companyName || '',
              website: details.companyWebsite || '',
              description: details.description || '',
              logoUrl: '',
              designation: details.designation || '',
              companyEmail: details.companyEmail || '',
              location: '',
              industry: '',
              companySize: '',
              foundedYear: ''
            })
          }
        }
      } catch (error) {
        console.error('Error fetching professional details:', error)
      }
    }

    fetchProfessionalDetails()
  }, [user?._id, organization])

  const handleSave = async () => {
    if (!organizationId) {
      showError('Organization not found. Please create an organization first.')
      return
    }

    try {
      setSaving(true)
      
      // Update organization profile
      const response = await fetch(`/api/organizations/${organizationId}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: company.companyName,
          website: company.website,
          email: company.companyEmail,
          about: company.description,
          location: company.location,
          industry: company.industry,
          companySize: company.companySize,
          foundedYear: company.foundedYear ? parseInt(company.foundedYear) : undefined,
          profilePicture: company.logoUrl
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setOrganization(data.organization)
          setIsEditing(false)
          showSuccess('Organization profile saved successfully!')
          addToast({
            type: 'success',
            title: 'Profile Saved',
            message: 'Your organization profile has been updated successfully.'
          })
        }
      } else {
        throw new Error('Failed to update organization profile')
      }
    } catch (error) {
      console.error('Error saving organization profile:', error)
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

  const handleProfilePictureChange = async (imageUrl: string) => {
    if (!organizationId) return

    try {
      const response = await fetch(`/api/organizations/${organizationId}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profilePicture: imageUrl })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setOrganization(data.organization)
          setCompany({ ...company, logoUrl: imageUrl })
        }
      }
    } catch (error) {
      console.error('Error updating profile picture:', error)
    }
  }

  const handleBannerImageChange = async (imageUrl: string) => {
    if (!organizationId) return

    try {
      const response = await fetch(`/api/organizations/${organizationId}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bannerImage: imageUrl })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setOrganization(data.organization)
        }
      }
    } catch (error) {
      console.error('Error updating banner image:', error)
    }
  }

  const handleCreatePost = async (postData: any) => {
    if (!organizationId || !user?._id) return

    try {
      // Extract data from PostModal format
      const images = postData.image ? [postData.image] : []
      const hashtags = postData.content?.match(/#\w+/g)?.map((tag: string) => tag.substring(1)) || []

      const response = await fetch(`/api/organizations/${organizationId}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postedBy: user._id,
          content: postData.content,
          images: images,
          hashtags: hashtags,
          type: postData.postType === 'job' ? 'job' : 'social',
          postType: postData.postType || 'post',
          commentsEnabled: true,
          location: postData.location
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setOrganizationPosts([data.post, ...organizationPosts])
          setIsPostModalOpen(false)
          showSuccess('Post created successfully!')
        }
      }
    } catch (error) {
      console.error('Error creating post:', error)
      showError('Failed to create post')
    }
  }

  const handleCreateProduct = async (productData: {
    name: string
    description: string
    price?: number
    currency?: string
    images?: string[]
    category?: string
    tags?: string[]
    website?: string
  }) => {
    if (!organizationId) return

    try {
      const response = await fetch(`/api/organizations/${organizationId}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setOrganizationProducts([data.product, ...organizationProducts])
          setIsProductModalOpen(false)
          showSuccess('Product added successfully!')
        }
      }
    } catch (error) {
      console.error('Error creating product:', error)
      showError('Failed to add product')
    }
  }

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

  const orgName = organization?.name || currentOrganization?.name || company.companyName || 'Your Organization'
  const orgProfilePic = organization?.profilePicture || company.logoUrl
  const orgBanner = organization?.bannerImage

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      {/* Banner Section */}
      <div className="relative mb-4 rounded-2xl overflow-hidden shadow-2xl">
        <div className="h-80 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 dark:from-primary/10 dark:via-accent/10 dark:to-primary/10 relative group">
          {orgBanner ? (
            <img 
              src={orgBanner} 
              alt="Organization Banner" 
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                // Fallback to gradient if image fails to load
                e.currentTarget.style.display = 'none'
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/40 via-accent/30 to-primary/40 dark:from-primary/20 dark:via-accent/15 dark:to-primary/20 flex items-center justify-center">
              <div className="text-center">
                <ImageIcon size={48} className="mx-auto mb-2 text-primary/50 dark:text-primary/30" />
                <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                  {isEditing ? 'Click to upload banner image' : 'No banner image'}
                </p>
              </div>
            </div>
          )}
          
          {/* Banner Upload Overlay - Only show in edit mode */}
          {isEditing && (
            <div className="absolute inset-0 bg-black/40 dark:bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center cursor-pointer z-10">
              <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/20 hover:bg-white/20 dark:hover:bg-white/10 transition-colors">
                <div className="flex flex-col items-center gap-2">
                  <Camera size={32} className="text-white" />
                  <span className="text-white text-sm font-medium">Change Banner</span>
                </div>
              </div>
              <div className="absolute inset-0">
                <ImageUpload
                  currentImage={orgBanner}
                  onImageChange={handleBannerImageChange}
                  type="banner"
                  className="w-full h-full opacity-0"
                />
              </div>
            </div>
          )}
        </div>
        
        {/* Profile Picture Overlay */}
        <div className="absolute -bottom-20 left-8 z-10">
          <div className="relative group">
            <div className="w-48 h-48 rounded-2xl border-4 border-background-light dark:border-background-dark bg-surface-light dark:bg-surface-dark overflow-hidden shadow-2xl transition-all duration-300 group-hover:shadow-primary/20 ring-4 ring-background-light/50 dark:ring-background-dark/50">
              {orgProfilePic ? (
                <img 
                  src={orgProfilePic} 
                  alt="Organization Logo" 
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    // Fallback to initial if image fails to load
                    const target = e.currentTarget
                    target.style.display = 'none'
                    // Show fallback
                    const parent = target.parentElement
                    if (parent) {
                      const fallback = parent.querySelector('.profile-fallback') as HTMLElement
                      if (fallback) fallback.style.display = 'flex'
                    }
                  }}
                />
              ) : null}
              {(!orgProfilePic || orgProfilePic === '') && (
                <div className="w-full h-full profile-fallback bg-gradient-to-br from-primary/30 via-accent/25 to-primary/30 dark:from-primary/20 dark:via-accent/15 dark:to-primary/20 flex items-center justify-center">
                  <div className="text-center">
                    <span className="text-primary dark:text-primary font-bold text-6xl block mb-2 drop-shadow-lg">
                      {orgName.charAt(0).toUpperCase()}
                    </span>
                    {orgName.length > 1 && (
                      <span className="text-primary/70 dark:text-primary/50 font-semibold text-lg block">
                        {orgName.charAt(1).toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
              )}
              
              {/* Profile Picture Upload Overlay - Only show in edit mode */}
              {isEditing && (
                <div className="absolute inset-0 bg-black/60 dark:bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center cursor-pointer rounded-2xl z-10">
                  <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md rounded-lg p-3 border border-white/20 hover:bg-white/20 dark:hover:bg-white/10 transition-colors">
                    <div className="flex flex-col items-center gap-1">
                      <Camera size={24} className="text-white" />
                      <span className="text-white text-xs font-medium">Change</span>
                    </div>
                  </div>
                  <div className="absolute inset-0 rounded-2xl">
                    <ImageUpload
                      currentImage={orgProfilePic}
                      onImageChange={handleProfilePictureChange}
                      type="profile"
                      className="w-full h-full opacity-0"
                    />
                  </div>
                </div>
              )}
            </div>
            
            {/* Camera icon badge for edit mode - Always visible when editing */}
            {isEditing && (
              <div className="absolute -bottom-2 -right-2 bg-primary text-black rounded-full p-3 shadow-xl hover:bg-primary/90 transition-all duration-300 hover:scale-110 cursor-pointer z-20 border-4 border-background-light dark:border-background-dark">
                <ImageUpload
                  currentImage={orgProfilePic}
                  onImageChange={handleProfilePictureChange}
                  type="profile"
                  className="w-full h-full opacity-0 absolute inset-0 rounded-full"
                />
                <Camera size={20} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Header Section */}
      <div className="mt-28 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
                {orgName}
              </h1>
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
            
            {organization?.location && (
              <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark mb-2">
                <MapPin size={16} />
                <span>{organization.location}</span>
              </div>
            )}
            
            {organization?.industry && (
              <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark mb-2">
                <Briefcase size={16} />
                <span>{organization.industry}</span>
              </div>
            )}
          </div>
          
          {!isEditing && (
            <button 
              onClick={() => setIsEditing(true)} 
              className="btn-primary flex items-center gap-2"
            >
              <Edit3 size={16} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border-light/50 dark:border-border-dark/50 mb-6">
        <div className="flex gap-1 overflow-x-auto scrollbar-hide">
          {[
            { id: 'about' as TabType, label: 'About', icon: FileText },
            { id: 'posts' as TabType, label: 'Posts', icon: MessageSquare },
            { id: 'products' as TabType, label: 'Products', icon: Package },
            { id: 'team' as TabType, label: 'Team', icon: Users },
            { id: 'chats' as TabType, label: 'Chats', icon: MessageSquare }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      {isEditing ? (
        <div className="space-y-8">
          {/* Organization Information Form */}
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
                  Location
                </label>
                <input
                  type="text"
                  value={company.location}
                  onChange={(e) => setCompany({ ...company, location: e.target.value })}
                  className="input-field"
                  placeholder="City, Country"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Industry
                </label>
                <input
                  type="text"
                  value={company.industry}
                  onChange={(e) => setCompany({ ...company, industry: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Technology, Healthcare"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Company Size
                </label>
                <input
                  type="text"
                  value={company.companySize}
                  onChange={(e) => setCompany({ ...company, companySize: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 1-10, 11-50, 51-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  Founded Year
                </label>
                <input
                  type="number"
                  value={company.foundedYear}
                  onChange={(e) => setCompany({ ...company, foundedYear: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 2020"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                  About Organization
                </label>
                <textarea
                  value={company.description}
                  onChange={(e) => setCompany({ ...company, description: e.target.value })}
                  className="input-field"
                  rows={6}
                  placeholder="Tell us about your organization..."
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4">
            <button onClick={() => setIsEditing(false)} className="btn-secondary flex items-center gap-2">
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
        <div className="space-y-6">
          {/* About Tab */}
          {activeTab === 'about' && (
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8">
              <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-6">About</h2>
              
              <div className="space-y-6">
                {organization?.about || company.description ? (
                  <p className="text-text_primary-light dark:text-text_primary-dark leading-relaxed whitespace-pre-wrap">
                    {organization?.about || company.description}
                  </p>
                ) : (
                  <p className="text-text_secondary-light dark:text-text_secondary-dark italic">
                    No description available. Click "Edit Profile" to add information about your organization.
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-border-light/50 dark:border-border-dark/50">
                  {organization?.website && (
                    <div className="flex items-center gap-3">
                      <Globe size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <div>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Website</p>
                        <a 
                          href={organization.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80 font-medium"
                        >
                          {organization.website}
                        </a>
                      </div>
                    </div>
                  )}

                  {organization?.email && (
                    <div className="flex items-center gap-3">
                      <Mail size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <div>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Email</p>
                        <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{organization.email}</p>
                      </div>
                    </div>
                  )}

                  {organization?.location && (
                    <div className="flex items-center gap-3">
                      <MapPin size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <div>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Location</p>
                        <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{organization.location}</p>
                      </div>
                    </div>
                  )}

                  {organization?.industry && (
                    <div className="flex items-center gap-3">
                      <Briefcase size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <div>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Industry</p>
                        <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{organization.industry}</p>
                      </div>
                    </div>
                  )}

                  {organization?.companySize && (
                    <div className="flex items-center gap-3">
                      <Users size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <div>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Company Size</p>
                        <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{organization.companySize}</p>
                      </div>
                    </div>
                  )}

                  {organization?.foundedYear && (
                    <div className="flex items-center gap-3">
                      <Calendar size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      <div>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Founded</p>
                        <p className="text-text_primary-light dark:text-text_primary-dark font-medium">{organization.foundedYear}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Posts Tab */}
          {activeTab === 'posts' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">Posts</h2>
                <button
                  onClick={() => setIsPostModalOpen(true)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus size={16} />
                  Create Post
                </button>
              </div>

              {loadingPosts ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 size={24} className="animate-spin text-primary" />
                </div>
              ) : organizationPosts.length > 0 ? (
                <div className="space-y-4">
                  {organizationPosts.map((post) => (
                    <div
                      key={post._id}
                      className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-6"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden ring-2 ring-primary/20">
                          {orgProfilePic ? (
                            <img 
                              src={orgProfilePic} 
                              alt={orgName} 
                              className="w-full h-full object-cover"
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none'
                                const parent = e.currentTarget.parentElement
                                if (parent) {
                                  const fallback = parent.querySelector('.post-profile-fallback') as HTMLElement
                                  if (fallback) fallback.style.display = 'flex'
                                }
                              }}
                            />
                          ) : null}
                          {(!orgProfilePic || orgProfilePic === '') && (
                            <span className="text-primary font-bold text-lg post-profile-fallback">{orgName.charAt(0)}</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">{orgName}</h3>
                            <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                              • {new Date(post.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-text_primary-light dark:text-text_primary-dark whitespace-pre-wrap">{post.content}</p>
                          {post.images && post.images.length > 0 && (
                            <div className="grid grid-cols-2 gap-2 mt-4">
                              {post.images.map((img: string, idx: number) => (
                                <img key={idx} src={img} alt={`Post image ${idx + 1}`} className="rounded-lg w-full h-48 object-cover" />
                              ))}
                            </div>
                          )}
                          {post.hashtags && post.hashtags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-4">
                              {post.hashtags.map((tag: string, idx: number) => (
                                <span key={idx} className="text-primary text-sm">#{tag}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-12 text-center">
                  <MessageSquare size={48} className="mx-auto mb-4 text-text_secondary-light dark:text-text_secondary-dark" />
                  <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">No posts yet</p>
                  <button
                    onClick={() => setIsPostModalOpen(true)}
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Create Your First Post
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">Products</h2>
                <button
                  onClick={() => setIsProductModalOpen(true)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus size={16} />
                  Add Product
                </button>
              </div>

              {loadingProducts ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 size={24} className="animate-spin text-primary" />
                </div>
              ) : organizationProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {organizationProducts.map((product) => (
                    <div
                      key={product._id}
                      className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 overflow-hidden hover:shadow-xl transition-shadow"
                    >
                      {product.images && product.images.length > 0 ? (
                        <img 
                          src={product.images[0]} 
                          alt={product.name} 
                          className="w-full h-48 object-cover"
                        />
                      ) : (
                        <div className="w-full h-48 bg-primary/10 flex items-center justify-center">
                          <Package size={48} className="text-primary/50" />
                        </div>
                      )}
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">{product.name}</h3>
                        <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm mb-4 line-clamp-2">
                          {product.description}
                        </p>
                        {product.price && (
                          <p className="text-primary font-bold text-lg mb-4">
                            {product.currency || 'USD'} {product.price}
                          </p>
                        )}
                        {product.website && (
                          <a
                            href={product.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:text-primary/80 text-sm font-medium"
                          >
                            Learn More →
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-12 text-center">
                  <Package size={48} className="mx-auto mb-4 text-text_secondary-light dark:text-text_secondary-dark" />
                  <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">No products yet</p>
                  <button
                    onClick={() => setIsProductModalOpen(true)}
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Add Your First Product
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Team Tab */}
          {activeTab === 'team' && (
            <TeamTab 
              workspace={{
                orgId: organizationId,
                currentUserId: user?._id
              }}
              onOrganizationCreated={() => {
                window.location.reload();
              }}
            />
          )}

          {/* Chats Tab */}
          {activeTab === 'chats' && (
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-12 text-center">
              <MessageSquare size={48} className="mx-auto mb-4 text-text_secondary-light dark:text-text_secondary-dark" />
              <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">Organization Chats</h2>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Chat functionality for organizations is coming soon!
              </p>
            </div>
          )}
        </div>
      )}

      {/* Post Modal */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onPost={handleCreatePost}
      />

      {/* Product Modal */}
      {isProductModalOpen && (
        <ProductModal
          isOpen={isProductModalOpen}
          onClose={() => setIsProductModalOpen(false)}
          onSave={handleCreateProduct}
        />
      )}
    </div>
  )
}

// Product Modal Component
function ProductModal({ isOpen, onClose, onSave }: { isOpen: boolean; onClose: () => void; onSave: (data: any) => void }) {
  const [productData, setProductData] = useState({
    name: '',
    description: '',
    price: '',
    currency: 'USD',
    images: [] as string[],
    category: '',
    tags: [] as string[],
    website: ''
  })
  const [newTag, setNewTag] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productData.name || !productData.description) {
      alert('Name and description are required')
      return
    }

    setSaving(true)
    try {
      await onSave({
        ...productData,
        price: productData.price ? parseFloat(productData.price) : undefined
      })
      setProductData({
        name: '',
        description: '',
        price: '',
        currency: 'USD',
        images: [],
        category: '',
        tags: [],
        website: ''
      })
    } finally {
      setSaving(false)
    }
  }

  const addTag = () => {
    if (newTag.trim() && !productData.tags.includes(newTag.trim())) {
      setProductData({ ...productData, tags: [...productData.tags, newTag.trim()] })
      setNewTag('')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
      <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-hide">
        <div className="flex items-center justify-between p-6 border-b border-border-light/50 dark:border-border-dark/50">
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">Add Product</h2>
          <button onClick={onClose} className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
              Product Name *
            </label>
            <input
              type="text"
              value={productData.name}
              onChange={(e) => setProductData({ ...productData, name: e.target.value })}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
              Description *
            </label>
            <textarea
              value={productData.description}
              onChange={(e) => setProductData({ ...productData, description: e.target.value })}
              className="input-field"
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Price
              </label>
              <input
                type="number"
                step="0.01"
                value={productData.price}
                onChange={(e) => setProductData({ ...productData, price: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Currency
              </label>
              <select
                value={productData.currency}
                onChange={(e) => setProductData({ ...productData, currency: e.target.value })}
                className="input-field"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="INR">INR</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
              Category
            </label>
            <input
              type="text"
              value={productData.category}
              onChange={(e) => setProductData({ ...productData, category: e.target.value })}
              className="input-field"
              placeholder="e.g., Software, Hardware, Service"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
              Website
            </label>
            <input
              type="url"
              value={productData.website}
              onChange={(e) => setProductData({ ...productData, website: e.target.value })}
              className="input-field"
              placeholder="https://yourproduct.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
              Tags
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                className="input-field flex-1"
                placeholder="Add a tag"
              />
              <button type="button" onClick={addTag} className="btn-primary">
                <Plus size={16} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {productData.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm flex items-center gap-2"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => setProductData({ ...productData, tags: productData.tags.filter((_, i) => i !== idx) })}
                    className="hover:text-primary/70"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-border-light/50 dark:border-border-dark/50">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={16} className="animate-spin" /> : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
