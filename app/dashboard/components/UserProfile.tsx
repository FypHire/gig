'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Edit3, MapPin, Calendar, Link2, ExternalLink, Play, Pause, Code, Star, MessageSquare, Plus, Bookmark, User, Users, UserCheck, ArrowLeft, FileText, X } from 'lucide-react'
import SocialPost from './SocialPost'
import JobCard from './JobCard'
import EditProfileModal from './EditProfileModal'
import PostModal from './PostModal'
import SavedPosts from './SavedPosts'
import SyncButton from './SyncButton'
import SyncedUsersModal from './SyncedUsersModal'
import { useUserStore as useUser } from '../../stores/userStore'
import { usePostsStore } from '../../stores/postsStore'
import { postsApi, jobApi, applicationApi, syncApi, profileApi } from '../../utils/api'

// Utility function to format time ago
const timeAgo = (date: Date | string) => {
  // Convert to Date object if it's a string
  const dateObj = typeof date === 'string' ? new Date(date) : date

  // Check if the date is valid
  if (isNaN(dateObj.getTime())) {
    return 'Invalid date'
  }

  const seconds = Math.floor((new Date().getTime() - dateObj.getTime()) / 1000)
  let interval = Math.floor(seconds / 31536000)
  if (interval > 1) return interval + " years ago"
  interval = Math.floor(seconds / 2592000)
  if (interval > 1) return interval + " months ago"
  interval = Math.floor(seconds / 86400)
  if (interval > 1) return interval + " days ago"
  interval = Math.floor(seconds / 3600)
  if (interval > 1) return interval + " hours ago"
  interval = Math.floor(seconds / 60)
  if (interval > 1) return interval + " minutes ago"
  return Math.floor(seconds) + " seconds ago"
}

// Utility function to get first letter capitalized
const getFirstLetter = (text: string | undefined | null): string => {
  if (!text || text.trim().length === 0) return '?'
  return text.trim()[0].toUpperCase()
}

interface UserProfileProps {
  viewingUserId?: string // Optional prop to view another user's profile
  onBackToMyProfile?: () => void // Callback to go back to current user's profile
  onViewUser?: (userId: string) => void // Callback to view another user's profile
  onOpenProfilePopup?: (userId: string) => void // Callback to open profile popup
  isPublicView?: boolean // Whether this is a public view (no login required)
}

export default function UserProfile({ viewingUserId, onBackToMyProfile, onViewUser, onOpenProfilePopup, isPublicView = false }: UserProfileProps) {
  const { user: currentUser, refreshUser, currentOrganization, loading: userStoreLoading } = useUser()
  const { loadSavedPosts, loadLikeStatuses } = usePostsStore()
  const [viewingUser, setViewingUser] = useState<any>(null)
  const [isViewingOtherUser, setIsViewingOtherUser] = useState(false)
  const [activeTab, setActiveTab] = useState('posts')
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isPostModalOpen, setIsPostModalOpen] = useState(false)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [showSavedPosts, setShowSavedPosts] = useState(false)
  const [userPosts, setUserPosts] = useState<any[]>([])
  const [userApplications, setUserApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [syncCount, setSyncCount] = useState(0)
  const [showSyncedModal, setShowSyncedModal] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [showResumeModal, setShowResumeModal] = useState(false)
  const [showImageViewer, setShowImageViewer] = useState(false)
  const [viewerImage, setViewerImage] = useState<{ url: string; type: 'profile' | 'banner' } | null>(null)
  const [isInlineEditing, setIsInlineEditing] = useState(false)
  const [inlineEditData, setInlineEditData] = useState({ name: '', bio: '', location: '', website: '' })
  const [savingInline, setSavingInline] = useState(false)

  // Load user data on component mount
  useEffect(() => {
    const loadUserData = async () => {
      // In public view mode, skip userStore loading check since no user is logged in
      if (!isPublicView) {
        // Wait for user store to finish loading
        if (userStoreLoading) return

        // In authenticated view, require currentUser
        if (!currentUser) {
          setLoading(false)
          return
        }
      }

      // In public view mode, viewingUserId is required
      if (isPublicView && !viewingUserId) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)

        if (viewingUserId && (isPublicView || viewingUserId !== currentUser?._id)) {
          // Loading another user's profile (or public view)
          setIsViewingOtherUser(true)

          // Load the other user's data - add timestamp to bust cache
          const timestamp = Date.now()
          const response = await fetch(`/api/users/${viewingUserId}/public?limit=10&page=1&_t=${timestamp}`)
          const data = await response.json()

          if (response.ok) {
            // Map the API response to include all portfolio fields
            const mappedUser = {
              ...data.user,
              skills: data.user.skills || [],
              projects: data.user.projects || [],
              experience: data.user.experience || [],
              education: data.user.education || [],
              openSourceContributions: data.user.openSourceContributions || [],
              resumes: data.user.resumes || []
            }
            setViewingUser(mappedUser)

            // Debug: Log the user data to see what we're getting
            console.log('User data from API:', mappedUser)
            console.log('Portfolio data:', {
              skills: mappedUser.skills?.length || 0,
              projects: mappedUser.projects?.length || 0,
              experience: mappedUser.experience?.length || 0,
              education: mappedUser.education?.length || 0
            })
            console.log('Stats:', data.user.stats)

            // Transform posts to match expected format
            // API now sends author/username directly, use them as-is
            console.log('Raw post data from API:', data.posts[0]) // Debug first post
            const transformedPosts = data.posts.map((post: any) => ({
              id: post.id,
              author: post.author || data.user.name || 'Unknown User',
              username: post.username || data.user.username || data.user.email?.split('@')[0] || 'user',
              authorId: post.authorId || data.user._id,
              profilePicture: post.profilePicture || data.user.profilePicture || '',
              postedByOrganization: post.postedByOrganization,
              content: post.content,
              postType: post.postType,
              commentsEnabled: post.commentsEnabled,
              createdAt: new Date(post.createdAt),
              likes: post.likes || 0,
              comments: post.comments || 0,
              image: post.image,
              hashtags: post.hashtags || [],
              // Job-specific fields
              title: post.title,
              company: post.company,
              location: post.location,
              salary: post.salary,
              type: post.type,
              description: post.description
            }))
            setUserPosts(transformedPosts)
            setSyncCount(data.user.stats?.synced || 0)
            setUserApplications([]) // Other users don't see applications
          } else {
            console.error('Error loading user profile:', data.error)
          }
        } else {
          // Loading current user's profile
          setIsViewingOtherUser(false)
          setViewingUser(null)

          // Load user posts
          const postsResponse = await postsApi.getPosts({ postedBy: currentUser._id })
          const transformedPosts = postsResponse.posts.map((post: any) => ({
            id: post._id,
            author: post.postedByOrganization?.name || post.postedBy?.name || 'Unknown User',
            username: post.postedBy?.username || post.postedBy?.email?.split('@')[0] || 'user',
            authorId: post.postedBy?._id || post.postedBy,
            profilePicture: post.postedByOrganization?.profilePicture || post.postedBy?.profilePicture || currentUser.profilePicture || '',
            postedByOrganization: post.postedByOrganization,
            content: post.content,
            postType: post.postType,
            commentsEnabled: post.commentsEnabled,
            createdAt: new Date(post.createdAt),
            likes: post.likeCount || 0,
            comments: post.comments?.length || 0,
            image: post.images?.[0],
            // Job-specific fields
            title: post.title,
            company: post.company,
            location: post.location,
            salary: post.salary,
            type: post.type,
            description: post.description
          }))
          setUserPosts(transformedPosts)

          // Load user applications
          const applicationsResponse = await applicationApi.getUserApplications(currentUser._id)
          if (applicationsResponse.success) {
            setUserApplications(applicationsResponse.applications)
          } else {
            setUserApplications([])
          }

          // Load sync count
          const syncStatus = await syncApi.getSyncStatus(currentUser._id, currentUser._id)
          setSyncCount(syncStatus.syncCount)
        }

      } catch (error) {
        console.error('Error loading user data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUserData()
  }, [currentUser, viewingUserId, refreshTrigger, userStoreLoading, isPublicView])

  // Preload postsStore cache when component mounts (not after posts load)
  useEffect(() => {
    if (!currentUser) return

    // Load all saved posts once for caching - EAGERLY on mount
    loadSavedPosts(currentUser._id)
  }, [currentUser, loadSavedPosts])

  // Load like statuses when userPosts are available
  const postIdsString = useMemo(() => 
    userPosts.map(p => p.id).join(','), 
    [userPosts.length, userPosts[0]?.id, userPosts[userPosts.length - 1]?.id]
  )
  
  useEffect(() => {
    if (!currentUser || userPosts.length === 0) return

    // Load like statuses for all visible posts
    const postIds = userPosts.map(p => p.id)
    loadLikeStatuses(postIds, currentUser._id)
  }, [currentUser, postIdsString, loadLikeStatuses]) // Only re-run if post IDs change

  // Determine which user to display
  const displayUser = isViewingOtherUser ? viewingUser : currentUser
  const user = displayUser // Keep the existing variable name for compatibility

  // Show loading state while user data is being fetched
  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
            Loading Profile...
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            Please wait while we load the profile information.
          </p>
        </div>
      </div>
    )
  }

  // In non-public view, require login
  if (!isPublicView && !currentUser) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
            Please Login
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            You need to be logged in to view your profile and access your personal information.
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

  // Show error if user is not found after loading
  if (!user) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8 text-center">
          <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <User size={40} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
            Profile Not Found
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            The requested user profile could not be found or is not available.
          </p>
          <button
            onClick={() => onBackToMyProfile?.()}
            className="px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            Back to My Profile
          </button>
        </div>
      </div>
    )
  }

  // Determine the profile to display: either the viewed user, or the current user/organization
  const displayBaseUser = isViewingOtherUser ? viewingUser : currentUser

  // Check if we should display the organization profile
  const shouldDisplayOrgProfile = !isViewingOtherUser && !!currentOrganization && currentUser?.isProfessional

  // Determine the active profile data source
  let activeProfileSource: any = displayBaseUser
  let activeSyncCount = syncCount
  let activePosts = userPosts

  if (shouldDisplayOrgProfile) {
    // If in Pro mode AND an organization is selected, use organization details
    // Use type assertion to access fields that may exist on the actual organization object
    const org = currentOrganization as any
    activeProfileSource = {
      ...displayBaseUser, // Keep user ID, email, etc.
      _id: org._id || currentOrganization.orgId, // Use orgId as ID
      name: currentOrganization.name,
      username: currentOrganization.orgId || currentOrganization.name.toLowerCase().replace(/\s/g, ''),
      bio: org.about || org.description || 'Professional organization account.',
      location: org.location || 'Location not specified',
      website: org.website || '',
      profilePicture: org.profilePicture || '',
      bannerImage: org.bannerImage || '',
      isOrganization: true, // New flag for easy identification
    }
    // Organizations still use followers/following system (not syncedUsers)
    // For now, use followers count as sync count for organizations
    activeSyncCount = org.followers?.length || 0
    // Posts still load for the user's ID, which should ideally be posts associated with the organization. 
    // This depends on how posts are linked (to postedByOrganization or postedBy user).
  }

  // Use the activeProfileSource to build the final profile object for rendering
  const profile = activeProfileSource ? {
    _id: activeProfileSource._id,
    name: activeProfileSource.name || 'Unknown Profile',
    username: activeProfileSource.username || activeProfileSource.email?.split('@')[0] || activeProfileSource.name?.toLowerCase().replace(/\s+/g, '.') || 'user',
    email: activeProfileSource.email || '',
    bio: activeProfileSource.bio || 'No bio available',
    location: activeProfileSource.location || 'Location not specified',
    website: activeProfileSource.website || '',
    joinedDate: new Date(activeProfileSource.createdAt || activeProfileSource.joinedDate || Date.now()),
    profilePicture: activeProfileSource.profilePicture || '',
    bannerImage: activeProfileSource.bannerImage || '',
    bioVideoUrl: activeProfileSource.bioVideoUrl || '', // User-specific, likely unused for org
    skills: activeProfileSource.skills || [], // User-specific, likely unused for org
    projects: activeProfileSource.projects || [], // User-specific, likely unused for org
    experience: activeProfileSource.experience || [], // User-specific, likely unused for org
    education: activeProfileSource.education || [], // User-specific, likely unused for org
    openSourceContributions: activeProfileSource.openSourceContributions || [], // User-specific, likely unused for org
    resumes: (activeProfileSource as any)?.resumes || [], // User-specific, likely unused for org
    isProfessional: activeProfileSource.isProfessional || false,
    professionalDetails: activeProfileSource.professionalDetails || null,
    isOrganization: activeProfileSource.isOrganization || false, // Use the new flag
    stats: {
      synced: activeSyncCount,
      posts: activePosts.length, // Should ideally be org posts count
      likes: activeProfileSource.likes?.length || 0 // User-specific
    }
  } : {
    name: 'Loading...',
    username: 'loading',
    email: '',
    bio: '',
    location: '',
    website: '',
    joinedDate: new Date(),
    profilePicture: '',
    bannerImage: '',
    bioVideoUrl: '',
    skills: [],
    projects: [],
    experience: [],
    education: [],
    openSourceContributions: [],
    isOrganization: false,
    stats: { synced: 0, posts: 0, likes: 0 }
  }

  // User data is now loaded from API and stored in state

  const toggleVideo = () => {
    setIsVideoPlaying(!isVideoPlaying)
  }

  const handleSaveProfile = async (updatedProfile: any) => {
    if (!user) return

    try {
      const response = await profileApi.updateProfile(user._id, {
        profilePicture: updatedProfile.profilePicture,
        bannerImage: updatedProfile.bannerImage,
        name: updatedProfile.name,
        bio: updatedProfile.bio,
        location: updatedProfile.location,
        website: updatedProfile.website,
        username: updatedProfile.username,
        skills: updatedProfile.skills || [],
        projects: updatedProfile.projects || [],
        experience: updatedProfile.experience || [],
        education: updatedProfile.education || [],
        openSourceContributions: updatedProfile.openSourceContributions || [],
        resumes: updatedProfile.resumes || []
      })

      console.log('Profile updated successfully:', response)
      // Refresh user data from Zustand store to show updated profile
      await refreshUser()

      // Trigger a reload of user data in this component
      setRefreshTrigger(prev => prev + 1)

      setIsEditModalOpen(false)

      // Check if portfolio is now complete and mark onboarding as completed
      const portfolioComplete = (updatedProfile.skills && updatedProfile.skills.length > 0) ||
        (updatedProfile.education && updatedProfile.education.length > 0) ||
        (updatedProfile.experience && updatedProfile.experience.length > 0) ||
        (updatedProfile.projects && updatedProfile.projects.length > 0)
      if (portfolioComplete) {
        localStorage.setItem('onboardingCompleted', 'true')
      }
    } catch (error: any) {
      console.error('Error updating profile:', error)

      // Extract error message from response if available
      let errorMessage = 'Failed to update profile. Please try again.'
      if (error?.message) {
        errorMessage = error.message
      } else if (error?.error) {
        errorMessage = error.error
      } else if (typeof error === 'string') {
        errorMessage = error
      }

      alert(errorMessage)
    }
  }

  const handleSaveInlineProfile = async () => {
    if (!user) return
    setSavingInline(true)
    try {
      await profileApi.updateProfile(user._id, {
        name: inlineEditData.name,
        bio: inlineEditData.bio,
        location: inlineEditData.location,
        website: inlineEditData.website,
      })
      await refreshUser()
      setRefreshTrigger(prev => prev + 1)
      setIsInlineEditing(false)
    } catch (e: any) {
      alert('Failed to save profile. Please try again.')
    } finally {
      setSavingInline(false)
    }
  }

  // Handle post deletion
  const handlePostDelete = (postId: string) => {
    setUserPosts(prevPosts => prevPosts.filter(post => post.id !== postId))
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'posts':
        // In public view, limit visible posts to 2
        const visiblePosts = isPublicView ? userPosts.slice(0, 2) : userPosts
        
        return (
          <div className="space-y-6">
            {visiblePosts.map((post, index) => (
              <div
                key={post.id}
                className="transform transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <SocialPost
                  post={post}
                  onViewUser={onViewUser}
                  onOpenProfilePopup={onOpenProfilePopup}
                  onDelete={handlePostDelete}
                />
              </div>
            ))}
            
            {/* Teaser for more posts in public view */}
            {isPublicView && userPosts.length > 2 && (
              <div className="relative">
                {/* Blur overlay teaser */}
                <div className="relative overflow-hidden rounded-xl border border-border-light/50 dark:border-border-dark/50">
                  {/* Blurred post preview */}
                  <div className="blur-sm pointer-events-none opacity-50">
                    <SocialPost
                      post={userPosts[2]}
                      onViewUser={onViewUser}
                      onOpenProfilePopup={onOpenProfilePopup}
                    />
                  </div>
                  
                  {/* Overlay message */}
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-transparent via-background-light/80 dark:via-background-dark/80 to-background-light dark:to-background-dark">
                    <div className="text-center px-6 py-8">
                      <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
                        <MessageSquare size={28} className="text-black" />
                      </div>
                      <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
                        {userPosts.length - 2} More Posts
                      </h3>
                      <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
                        Sign up to view all posts and connect
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {userPosts.length === 0 && (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare size={32} className="text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  No posts yet
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  Share your thoughts and experiences with the community
                </p>
              </div>
            )}
          </div>
        )
      case 'applications':
        return (
          <div className="space-y-6">
            {userApplications.map((application, index) => (
              <div
                key={application.jobId}
                className="border border-border-light/50 dark:border-border-dark/50 rounded-xl p-6 bg-background-light/50 dark:bg-background-dark/50 hover:shadow-lg transition-all duration-300 hover:scale-[1.01] group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Application Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-bold text-text_primary-light dark:text-text_primary-dark text-lg">
                      {application.jobTitle}
                    </h3>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark">
                      {application.company} • {application.location} • {application.jobType}
                    </p>
                    <p className="text-sm text-accent font-medium">{application.salary}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${application.application.status === 'accepted' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      application.application.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                        application.application.status === 'interview_scheduled' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                      {application.application.status === 'accepted' ? '✅ Accepted' :
                        application.application.status === 'rejected' ? '❌ Rejected' :
                          application.application.status === 'interview_scheduled' ? '📅 Interview Scheduled' :
                            '⏳ Under Review'}
                    </div>
                    <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                      Applied {timeAgo(application.application.appliedAt)}
                    </span>
                  </div>
                </div>

                {/* Application Status Progress - Dynamic Rounds */}
                <div className="mb-4">
                  <div className="space-y-3">
                    {/* Step 1: Applied - Always shown */}
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold">
                        ✓
                      </div>
                      <div className="flex-1">
                        <span className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
                          Applied
                        </span>
                        <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                          Application submitted on {new Date(application.application.appliedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Dynamic Interview Rounds */}
                    {application.jobDetails?.interviewRounds > 0 && application.jobDetails?.roundDetails ? (
                      application.jobDetails.roundDetails.map((round: any) => {
                        const roundStatus = application.application.roundStatuses?.find((r: any) => r.roundNumber === round.roundNumber)
                        const status = roundStatus?.status || 'pending'
                        const isCompleted = status === 'completed'
                        const isShortlisted = status === 'shortlisted'
                        const isRejected = status === 'rejected'
                        const isPending = status === 'pending'

                        return (
                          <div key={round.roundNumber} className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${isCompleted ? 'bg-green-500 text-white' :
                              isShortlisted ? 'bg-blue-500 text-white' :
                                isRejected ? 'bg-red-500 text-white' :
                                  'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400'
                              }`}>
                              {isCompleted ? '✓' : isRejected ? '✕' : round.roundNumber}
                            </div>
                            <div className="flex-1">
                              <span className={`text-sm font-medium ${isCompleted || isShortlisted || isRejected
                                ? 'text-text_primary-light dark:text-text_primary-dark'
                                : 'text-text_secondary-light dark:text-text_secondary-dark'
                                }`}>
                                {round.roundName || `Round ${round.roundNumber}`}
                              </span>
                              <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                {isCompleted ? `Completed on ${roundStatus?.completedDate ? new Date(roundStatus.completedDate).toLocaleDateString() : 'N/A'}` :
                                  isShortlisted ? roundStatus?.scheduledDate
                                    ? `Scheduled for ${new Date(roundStatus.scheduledDate).toLocaleDateString()} at ${new Date(roundStatus.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                                    : 'Shortlisted - Date to be scheduled' :
                                    isRejected ? 'Not selected for this round' :
                                      'Pending review'}
                              </p>
                            </div>
                          </div>
                        )
                      })
                    ) : (
                      /* Fallback: Under Review if no rounds defined */
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${application.application.status === 'pending' || application.application.status === 'reviewed' ||
                          application.application.status === 'accepted' || application.application.status === 'rejected'
                          ? 'bg-green-500 text-white' : 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400'
                          }`}>
                          {application.application.status === 'pending' || application.application.status === 'reviewed' ||
                            application.application.status === 'accepted' || application.application.status === 'rejected' ? '✓' : '2'}
                        </div>
                        <div className="flex-1">
                          <span className={`text-sm font-medium ${application.application.status === 'pending' || application.application.status === 'reviewed' ||
                            application.application.status === 'accepted' || application.application.status === 'rejected'
                            ? 'text-text_primary-light dark:text-text_primary-dark' : 'text-text_secondary-light dark:text-text_secondary-dark'
                            }`}>
                            Under Review
                          </span>
                          <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                            Your application is being reviewed by the hiring team
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Final Decision */}
                    {(application.application.status === 'accepted' || application.application.status === 'rejected') && (
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${application.application.status === 'accepted'
                          ? 'bg-green-500 text-white'
                          : 'bg-red-500 text-white'
                          }`}>
                          {application.application.status === 'accepted' ? '✓' : '✕'}
                        </div>
                        <div className="flex-1">
                          <span className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
                            {application.application.status === 'accepted' ? 'Congratulations!' : 'Not Selected'}
                          </span>
                          <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                            {application.application.status === 'accepted'
                              ? 'You have been selected for this position!'
                              : 'Thank you for your interest. Keep applying!'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Next Round Notification - Only show if date is in future and round is not completed */}
                {application.application.nextRoundDate && (() => {
                  const nextRoundDate = new Date(application.application.nextRoundDate)
                  const now = new Date()
                  const isFuture = nextRoundDate > now

                  // Check if the round associated with this date is completed
                  const roundWithDate = application.application.roundStatuses?.find((r: any) =>
                    r.scheduledDate && new Date(r.scheduledDate).getTime() === nextRoundDate.getTime()
                  )
                  const isRoundCompleted = roundWithDate?.status === 'completed'

                  // Only show if date is in future and round is not completed
                  return isFuture && !isRoundCompleted
                })() && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-blue-600 dark:text-blue-400">📅</span>
                        <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
                          Upcoming Interview
                        </span>
                      </div>
                      <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                        Your next interview is scheduled for {new Date(application.application.nextRoundDate).toLocaleDateString()} at {new Date(application.application.nextRoundDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  )}

                {/* Shortlisted but not scheduled */}
                {application.application.roundStatuses?.some((r: any) => r.status === 'shortlisted' && !r.scheduledDate) && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-yellow-600 dark:text-yellow-400">⏰</span>
                      <span className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                        Interview Scheduled Soon
                      </span>
                    </div>
                    <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                      You've been shortlisted! Interview date will be communicated soon.
                    </p>
                  </div>
                )}

                {application.application.status === 'accepted' && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-green-600 dark:text-green-400">🎉</span>
                      <span className="text-sm font-medium text-green-800 dark:text-green-300">
                        Congratulations! Offer Extended
                      </span>
                    </div>
                  </div>
                )}

                {application.application.status === 'rejected' && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-red-600 dark:text-red-400">💔</span>
                      <span className="text-sm font-medium text-red-800 dark:text-red-300">
                        Application Not Selected
                      </span>
                    </div>
                    <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                      Keep applying! Every rejection brings you closer to the right opportunity.
                    </p>
                  </div>
                )}
              </div>
            ))}

            {userApplications.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📋</div>
                <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  No Applications Yet
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  Start applying to jobs to track your application progress here.
                </p>
              </div>
            )}
          </div>
        )
      case 'portfolio':
        const isOwnProfile = !isViewingOtherUser && !isPublicView
        const portfolioComplete = (profile.skills && profile.skills.length > 0) ||
          (profile.education && profile.education.length > 0) ||
          (profile.experience && profile.experience.length > 0) ||
          (profile.projects && profile.projects.length > 0)

        return (
          <div className="p-4 space-y-6">
            {isOwnProfile && !portfolioComplete && (
              <div className="bg-gradient-to-r from-primary/20 to-accent/20 dark:from-primary/10 dark:to-accent/10 rounded-xl p-6 border border-primary/30 dark:border-primary/20 mb-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">📝</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
                      Complete Your Portfolio
                    </h3>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
                      Add your skills, education, experience, or projects to get started. Your portfolio helps others discover your expertise!
                    </p>
                    <button
                      onClick={() => setIsEditModalOpen(true)}
                      className="px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105"
                    >
                      Edit Profile
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* AI-Generated Professional Summary */}
            {(user as any)?.aiSummary && (
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl border border-blue-200/50 dark:border-blue-800/50 p-6 shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">🤖</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-2 flex items-center gap-2">
                      AI-Generated Professional Summary
                      <span className="text-xs font-normal px-2 py-1 bg-blue-500/20 text-blue-700 dark:text-blue-300 rounded-full">
                        Auto-generated
                      </span>
                    </h3>
                    <p className="text-text_primary-light dark:text-text_primary-dark leading-relaxed mb-3">
                      {(user as any).aiSummary}
                    </p>
                    {(user as any)?.aiSkills && (user as any).aiSkills.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {(user as any).aiSkills.slice(0, 10).map((skill: string, index: number) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                    {(user as any)?.lastResumeAnalysis && (
                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-3">
                        Last analyzed: {new Date((user as any).lastResumeAnalysis).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Resume Section - Show All Resumes */}
            {profile.resumes && profile.resumes.length > 0 && (() => {
              const sortedResumes = [...profile.resumes].sort((a: any, b: any) => {
                return new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime()
              })
              // When viewing another user, only show public resumes
              const visibleResumes = isViewingOtherUser
                ? sortedResumes.filter((r: any) => r.isPublic !== false)
                : sortedResumes

              if (visibleResumes.length === 0) return null

              return (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark">
                      Resume{visibleResumes.length > 1 ? 's' : ''}
                    </h3>
                    {!isViewingOtherUser && (
                      <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        {profile.resumes.length} uploaded · {sortedResumes.filter((r: any) => r.isPublic !== false).length} public
                      </span>
                    )}
                  </div>
                  <div className="space-y-3">
                    {visibleResumes.map((resume: any, index: number) => (
                      <div
                        key={index}
                        className="flex items-center gap-4 p-4 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-md transition-all duration-200 group"
                      >
                        <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                          <FileText className="text-primary" size={24} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-text_primary-light dark:text-text_primary-dark truncate">
                            {resume.fileName || `Resume ${index + 1}`}
                          </p>
                          <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                            Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}
                            {!isViewingOtherUser && (
                              <span className={`ml-2 ${resume.isPublic !== false ? 'text-green-500' : 'text-yellow-500'}`}>
                                · {resume.isPublic !== false ? 'Public' : 'Private'}
                              </span>
                            )}
                          </p>
                        </div>
                        {resume.url && (
                          <a
                            href={resume.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 px-4 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-black rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5"
                          >
                            <ExternalLink size={14} />
                            View
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })()}

            {/* Skills */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">Skills & Expertise</h3>
              <div className="flex flex-wrap gap-3">
                {profile.skills.map((skill: string, index: number) => (
                  <span
                    key={skill}
                    className="px-3 py-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary text-sm font-semibold rounded-full border border-primary/20 hover:from-primary/30 hover:to-primary/20 hover:scale-105 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {skill}
                  </span>
                ))}
                {profile.skills.length === 0 && (
                  <div className="w-full text-center py-8 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">🎯</div>
                    <p>No skills added yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Projects */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-4">Projects</h3>
              <div className="space-y-4">
                {(profile.projects || []).map((project: any, index: number) => (
                  <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <span className="text-primary text-lg font-bold">{getFirstLetter(project.name)}</span>
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-bold text-text_primary-light dark:text-text_primary-dark text-xl mb-1">{project.name}</h4>
                            {project.description && (
                              <p className="text-sm text-text_primary-light dark:text-text_primary-dark mb-3">{project.description}</p>
                            )}
                          </div>
                        </div>

                        {/* Project Dates */}
                        {(project.startMonth && project.startYear) && (
                          <div className="flex items-center gap-2 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            <span>📅</span>
                            <span>
                              {project.startMonth} {project.startYear} - {project.isCurrentlyWorking ? 'Present' : (project.endMonth && project.endYear ? `${project.endMonth} ${project.endYear}` : 'Ongoing')}
                            </span>
                          </div>
                        )}

                        {/* Project Skills */}
                        {project.skills && project.skills.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {project.skills.map((skill: string, idx: number) => (
                              <span key={idx} className="px-3 py-1 bg-primary/20 text-primary rounded-full text-xs font-medium">{skill}</span>
                            ))}
                          </div>
                        )}

                        {/* Associated With */}
                        {project.associatedWith && (
                          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            <span className="font-semibold">Associated with:</span> {project.associatedWith}
                          </div>
                        )}

                        {/* Contributors */}
                        {project.contributors && project.contributors.length > 0 && (
                          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            <span className="font-semibold">Contributors:</span> {project.contributors.join(', ')}
                          </div>
                        )}

                        {/* Project Media */}
                        {project.media && project.media.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            {project.media.map((mediaUrl: string, idx: number) => (
                              <img key={idx} src={mediaUrl} alt={`${project.name} media ${idx + 1}`} className="w-full h-32 object-cover rounded-lg" />
                            ))}
                          </div>
                        )}

                        {/* Project URL */}
                        {project.url && (
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors text-sm font-medium mt-2"
                          >
                            <ExternalLink size={14} />
                            View Project →
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {(profile.projects || []).length === 0 && (
                  <div className="w-full text-center py-8 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">🚀</div>
                    <p>No projects added yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Experience */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-6 flex items-center gap-2">
                <div className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center">
                  <span className="text-primary text-sm font-bold">💼</span>
                </div>
                Professional Experience
              </h3>
              <div className="space-y-4">
                {profile.experience.map((exp: any, index: number) => (
                  <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <span className="text-primary text-lg font-bold">{getFirstLetter(exp.company)}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">{exp.title}</h4>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-accent font-semibold text-sm">{exp.company}</span>
                          {exp.employmentType && (
                            <>
                              <span className="text-text_secondary-light dark:text-text_secondary-dark">•</span>
                              <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">{exp.employmentType}</span>
                            </>
                          )}
                          {(exp.startMonth && exp.startYear) && (
                            <>
                              <span className="text-text_secondary-light dark:text-text_secondary-dark">•</span>
                              <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                                {exp.startMonth} {exp.startYear} - {exp.isCurrentlyWorking ? 'Present' : (exp.endMonth && exp.endYear ? `${exp.endMonth} ${exp.endYear}` : '')}
                              </span>
                            </>
                          )}
                        </div>
                        {exp.location && (
                          <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm mb-2">
                            📍 {exp.location} {exp.locationType && `(${exp.locationType})`}
                          </p>
                        )}
                        {exp.description && <p className="text-text_primary-light dark:text-text_primary-dark leading-relaxed mb-3">{exp.description}</p>}

                        {/* Experience Skills */}
                        {exp.skills && exp.skills.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {exp.skills.map((skill: string, idx: number) => (
                              <span key={idx} className="px-2 py-1 bg-primary/20 text-primary rounded-full text-xs font-medium">{skill}</span>
                            ))}
                          </div>
                        )}

                        {/* Profile Headline */}
                        {exp.profileHeadline && (
                          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-2 italic">
                            "{exp.profileHeadline}"
                          </p>
                        )}

                        {/* Job Source */}
                        {exp.jobSource && (
                          <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
                            Source: {exp.jobSource}
                          </p>
                        )}

                        {/* Experience Media */}
                        {exp.media && exp.media.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-3">
                            {exp.media.map((mediaUrl: string, idx: number) => (
                              <img key={idx} src={mediaUrl} alt={`${exp.title} media ${idx + 1}`} className="w-full h-32 object-cover rounded-lg" />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {profile.experience.length === 0 && (
                  <div className="w-full text-center py-12 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">💼</div>
                    <p>No experience added yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Education */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-6 flex items-center gap-2">
                <div className="w-6 h-6 bg-accent/10 rounded-lg flex items-center justify-center">
                  <span className="text-accent text-sm font-bold">🎓</span>
                </div>
                Education
              </h3>
              <div className="space-y-4">
                {profile.education.map((edu: any, index: number) => (
                  <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-accent/20 to-accent/10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <span className="text-accent text-lg font-bold">{getFirstLetter(edu.school)}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">{edu.degree || 'Degree'}</h4>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-accent font-semibold text-sm">{edu.school}</span>
                          {edu.fieldOfStudy && (
                            <>
                              <span className="text-text_secondary-light dark:text-text_secondary-dark">•</span>
                              <span className="text-text_secondary-light dark:text-text_secondary-dark text-sm">{edu.fieldOfStudy}</span>
                            </>
                          )}
                        </div>
                        {(edu.startMonth && edu.startYear) && (
                          <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                            {edu.startMonth} {edu.startYear} - {edu.endMonth && edu.endYear ? `${edu.endMonth} ${edu.endYear}` : 'Present'}
                            {edu.grade && ` • Grade: ${edu.grade}`}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {profile.education.length === 0 && (
                  <div className="w-full text-center py-12 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">🎓</div>
                    <p>No education added yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Open Source Contributions */}
            <div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark mb-6 flex items-center gap-2">
                <div className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Code size={16} className="text-primary" />
                </div>
                Open Source Contributions
              </h3>
              <div className="space-y-4">
                {profile.openSourceContributions.map((contrib: any, index: number) => (
                  <div key={index} className="p-6 bg-gradient-to-br from-background-light/50 to-surface-light/30 dark:from-background-dark/50 dark:to-surface-dark/30 rounded-2xl border border-border-light/20 dark:border-border-dark/20 hover:shadow-lg transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <span className="text-primary text-lg font-bold">{getFirstLetter(contrib.name)}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">{contrib.name}</h4>
                        <p className="text-text_primary-light dark:text-text_primary-dark mb-4 leading-relaxed">{contrib.description}</p>
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full">
                            <Star size={14} className="text-primary" />
                            <span className="text-primary font-semibold text-sm">{contrib.stars} stars</span>
                          </div>
                          <a
                            href={contrib.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/20 to-primary/10 text-primary rounded-lg hover:from-primary/30 hover:to-primary/20 transition-all duration-200 font-semibold text-sm border border-primary/20 hover:scale-105"
                          >
                            <ExternalLink size={14} />
                            View on GitHub
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {profile.openSourceContributions.length === 0 && (
                  <div className="w-full text-center py-12 text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="text-4xl mb-2">💻</div>
                    <p>No open source contributions yet</p>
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

  // Show Saved Posts page if active
  if (showSavedPosts) {
    return <SavedPosts onBack={() => setShowSavedPosts(false)} onOpenProfilePopup={onOpenProfilePopup} />
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Profile Banner */}
      <div className="relative group">
        {/* Banner Image */}
        <div
          className="h-48 md:h-64 bg-gradient-to-br from-primary/30 via-accent/20 to-primary/40 rounded-t-xl overflow-hidden relative cursor-pointer"
          onClick={() => {
            if (profile.bannerImage) {
              setViewerImage({ url: profile.bannerImage, type: 'banner' })
              setShowImageViewer(true)
            }
          }}
        >
          {profile.bannerImage ? (
            <>
              <img src={profile.bannerImage} alt="Banner" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="px-4 py-2 bg-white/90 dark:bg-black/90 rounded-lg text-sm font-medium text-gray-900 dark:text-white">
                  Click to view full size
                </div>
              </div>
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/40 via-accent/30 to-primary/50 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
              <div className="text-6xl opacity-60 animate-bounce">🌊</div>
              <div className="absolute top-4 right-4 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse"></div>
              <div className="absolute bottom-4 left-4 w-16 h-16 bg-accent/20 rounded-full blur-lg animate-pulse delay-1000"></div>
            </div>
          )}
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
        </div>

        {/* Bio Video Overlay */}
        {profile.bioVideoUrl && (
          <div className="absolute top-4 right-4">
            <button
              onClick={toggleVideo}
              className="w-12 h-12 bg-black/70 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
            >
              {isVideoPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
          </div>
        )}

        {/* Profile Info Overlay */}
        <div className="absolute -bottom-16 left-4 md:left-6">
          <div className="relative group">
            <div
              className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-surface-light dark:border-surface-dark overflow-hidden bg-gradient-to-br from-primary to-accent shadow-2xl transition-all duration-300 group-hover:scale-105 group-hover:shadow-primary/25 cursor-pointer"
              onClick={() => {
                if (profile.profilePicture) {
                  setViewerImage({ url: profile.profilePicture, type: 'profile' })
                  setShowImageViewer(true)
                }
              }}
            >
              {profile.profilePicture ? (
                <>
                  <img src={profile.profilePicture} alt="Profile" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="text-white text-xs font-medium">View</div>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-2xl md:text-3xl font-bold bg-gradient-to-br from-primary to-accent">
                  {profile.name[0]}
                </div>
              )}
            </div>
            {/* Online status indicator */}
            <div className="absolute -bottom-1 -right-1 w-6 h-6 md:w-8 md:h-8 bg-accent rounded-full border-4 border-surface-light dark:border-surface-dark flex items-center justify-center">
              <div className="w-3 h-3 md:w-4 md:h-4 bg-white rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Back Button (when viewing other user) or Edit Button (when viewing own profile) */}
        <div className="absolute top-4 left-4">
          {(isViewingOtherUser || isPublicView) ? (
            <button
              onClick={() => {
                // Reset to current user's profile or go back
                if (onBackToMyProfile) {
                  onBackToMyProfile()
                }
              }}
              className="px-4 py-2 bg-white/10 dark:bg-black/20 backdrop-blur-md text-white rounded-full text-sm font-medium hover:bg-white/20 dark:hover:bg-black/30 transition-all duration-300 flex items-center gap-2 border border-white/20 hover:border-white/30 shadow-lg hover:shadow-xl"
            >
              <ArrowLeft size={16} />
              Back
            </button>
          ) : (
            <button
              onClick={() => {
                setInlineEditData({ name: profile.name, bio: profile.bio, location: profile.location, website: profile.website })
                setIsInlineEditing(true)
              }}
              className="px-4 py-2 bg-white/10 dark:bg-black/20 backdrop-blur-md text-white rounded-full text-sm font-medium hover:bg-white/20 dark:hover:bg-black/30 transition-all duration-300 flex items-center gap-2 border border-white/20 hover:border-white/30 shadow-lg hover:shadow-xl"
            >
              <Edit3 size={16} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Profile Content */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-b-xl border-x border-b border-border-light/50 dark:border-border-dark/50">
        {/* Profile Header */}
        <div className="pt-20 pb-6 px-4 md:px-6 border-b border-border-light/50 dark:border-border-dark/50">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="flex-1">
              {/* Inline editable bio, name, location, website */}
              <div className="flex items-center gap-3 mb-2">
                {(isInlineEditing && !isPublicView) ? (
                  <input
                    value={inlineEditData.name}
                    onChange={(e) => setInlineEditData({ ...inlineEditData, name: e.target.value })}
                    className="text-2xl md:text-3xl font-bold bg-transparent border-b-2 border-primary focus:outline-none text-text_primary-light dark:text-text_primary-dark w-full max-w-xs"
                    placeholder="Your name"
                  />
                ) : (
                  <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark bg-gradient-to-r from-text_primary-light to-primary dark:from-text_primary-dark dark:to-primary bg-clip-text text-transparent">
                    {profile.name}
                  </h1>
                )}
                <div className="px-2 py-1 bg-accent/20 text-accent text-xs font-semibold rounded-full border border-accent/30">
                  {profile.isOrganization ? 'Organization' : 'Verified'}
                </div>
              </div>
              <p className="text-text_secondary-light dark:text-text_secondary-dark text-lg mb-4">
                @{profile.username}
              </p>

              {(isInlineEditing && !isPublicView) ? (
                <textarea
                  value={inlineEditData.bio}
                  onChange={(e) => setInlineEditData({ ...inlineEditData, bio: e.target.value })}
                  className="w-full px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 text-text_primary-light dark:text-text_primary-dark resize-none text-sm leading-relaxed mb-4"
                  rows={3}
                  placeholder="Tell people about yourself..."
                />
              ) : (
                <p className="text-text_primary-light dark:text-text_primary-dark mt-3 leading-relaxed text-base mb-4">
                  {profile.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-6 mt-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                {(isInlineEditing && !isPublicView) ? (
                  <>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} />
                      <input
                        value={inlineEditData.location}
                        onChange={(e) => setInlineEditData({ ...inlineEditData, location: e.target.value })}
                        className="bg-transparent border-b border-border-light dark:border-border-dark focus:outline-none focus:border-primary text-text_primary-light dark:text-text_primary-dark text-sm w-36"
                        placeholder="City, Country"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Link2 size={16} />
                      <input
                        value={inlineEditData.website}
                        onChange={(e) => setInlineEditData({ ...inlineEditData, website: e.target.value })}
                        className="bg-transparent border-b border-border-light dark:border-border-dark focus:outline-none focus:border-primary text-text_primary-light dark:text-text_primary-dark text-sm w-48"
                        placeholder="https://yourwebsite.com"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                      <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                        <MapPin size={16} className="group-hover:text-primary transition-colors duration-200" />
                      </div>
                      <span className="font-medium">{profile.location}</span>
                    </div>
                    <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                      <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                        <Link2 size={16} className="group-hover:text-primary transition-colors duration-200" />
                      </div>
                      <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">
                        {profile.website?.replace('https://', '')}
                      </a>
                    </div>
                  </>
                )}
                <div className="flex items-center gap-2 hover:text-primary transition-colors duration-200 cursor-pointer group">
                  <div className="p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg group-hover:bg-primary/10 transition-colors duration-200">
                    <Calendar size={16} className="group-hover:text-primary transition-colors duration-200" />
                  </div>
                  <span className="font-medium">Joined {profile.joinedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6">
                <div className="flex gap-8 text-sm">
                  <div
                    onClick={() => setShowSyncedModal(true)}
                    className="flex items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer group"
                  >
                    <span className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors duration-200">
                      {profile.stats.synced}
                    </span>
                    <span className="text-text_secondary-light dark:text-text_secondary-dark font-medium">Sync</span>
                  </div>
                </div>
                <div className="flex gap-3">
                  {isViewingOtherUser ? (
                    // Show sync button for other users
                    <SyncButton
                      targetUserId={viewingUserId || ''}
                      targetUserName={profile.name}
                      showCounts={false}
                      onSyncChange={(isSynced, syncCount) => {
                        setSyncCount(syncCount)
                      }}
                    />
                  ) : (isInlineEditing && !isPublicView) ? (
                    // Inline edit save/cancel/edit-details buttons
                    <>
                      <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="px-4 py-2 border border-border-light dark:border-border-dark text-text_secondary-light dark:text-text_secondary-dark rounded-xl hover:bg-surface-light dark:hover:bg-surface-dark transition-all duration-200 font-medium text-sm flex items-center gap-2"
                      >
                        <Edit3 size={15} />
                        Edit Details
                      </button>
                      <button
                        onClick={() => setIsInlineEditing(false)}
                        className="px-4 py-2 border border-border-light dark:border-border-dark text-text_secondary-light dark:text-text_secondary-dark rounded-xl hover:bg-surface-light dark:hover:bg-surface-dark transition-all duration-200 font-medium text-sm"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveInlineProfile}
                        disabled={savingInline}
                        className="px-6 py-2 bg-primary text-black rounded-xl hover:bg-primary/90 transition-all duration-200 font-semibold shadow-md disabled:opacity-50 flex items-center gap-2 text-sm"
                      >
                        {savingInline ? <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : null}
                        Save
                      </button>
                    </>
                  ) : (
                    // Show saved posts and create post buttons for current user (not in public view)
                    <>
                      {!isPublicView && !isViewingOtherUser && (
                        <>
                          <button
                            onClick={() => setShowSavedPosts(true)}
                            className="px-4 py-2 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-xl hover:bg-blue-200 dark:hover:bg-blue-900/30 transition-all duration-200 font-medium flex items-center gap-2 border border-blue-200 dark:border-blue-800"
                          >
                            <Bookmark size={18} />
                            Saved
                          </button>
                          <button
                            onClick={() => setIsPostModalOpen(true)}
                            className="px-6 py-3 bg-gradient-to-r from-primary to-primary/90 text-black rounded-xl hover:from-primary/90 hover:to-primary transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2"
                          >
                            <Plus size={18} />
                            Post
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-border-light/50 dark:border-border-dark/50 bg-background-light/50 dark:bg-background-dark/50">
          {[
            { id: 'posts', label: 'Posts', count: profile.stats.posts },
            // Only show applications tab for current user (not for organizations, other users, or public view)
            ...((isViewingOtherUser || profile.isOrganization || isPublicView) ? [] : [{ id: 'applications', label: 'Applications', count: userApplications.length }]),
            // Show portfolio tab for everyone except organizations
            ...(profile.isOrganization ? [] : [{ id: 'portfolio', label: 'Portfolio', count: null }]),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-6 py-4 text-sm font-semibold transition-all duration-300 relative group ${activeTab === tab.id
                ? 'text-primary bg-primary/5'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark hover:bg-surface-light/50 dark:hover:bg-surface-dark/50'
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <span className="relative">
                  {tab.label}
                  {tab.count !== null && (
                    <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${activeTab === tab.id
                      ? 'bg-primary/20 text-primary'
                      : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark'
                      }`}>
                      {tab.count}
                    </span>
                  )}
                </span>
              </div>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent rounded-t-full"></div>
              )}
              {activeTab !== tab.id && (
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-8"></div>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-96 bg-gradient-to-br from-background-light/30 to-surface-light/30 dark:from-background-dark/30 dark:to-surface-dark/30">
          <div className="p-6">
            {renderTabContent()}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        profile={profile}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveProfile}
      />

      {/* Post Modal */}
      <PostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onPost={async (newPost) => {
          try {
            const org = currentOrganization as any
            const response = await postsApi.createPost({
              postedBy: user?._id,
              postedByOrganizationId: (profile.isOrganization && org?._id) ? org._id : undefined,
              content: newPost.content,
              postType: newPost.postType,
              commentsEnabled: newPost.commentsEnabled,
              type: 'social'
            })

            // Add the new post to the user's posts
            const transformedNewPost = {
              id: response.post._id,
              author: response.post.postedByOrganization?.name || response.post.postedBy?.name || 'Unknown User',
              username: response.post.postedBy?.username || response.post.postedBy?.email?.split('@')[0] || 'user',
              authorId: response.post.postedBy?._id || response.post.postedBy,
              profilePicture: response.post.postedByOrganization?.profilePicture || response.post.postedBy?.profilePicture || '',
              postedByOrganization: response.post.postedByOrganization,
              content: response.post.content,
              postType: response.post.postType,
              commentsEnabled: response.post.commentsEnabled,
              createdAt: new Date(response.post.createdAt),
              likes: response.post.likes?.length || 0,
              comments: response.post.comments?.length || 0,
              image: response.post.images?.[0]
            }

            setUserPosts([transformedNewPost, ...userPosts])
            console.log('New post created:', response)
          } catch (error) {
            console.error('Error creating post:', error)
            alert('Failed to create post. Please try again.')
          }
        }}
      />

      {/* Synced Users Modal */}
      <SyncedUsersModal
        isOpen={showSyncedModal}
        onClose={() => setShowSyncedModal(false)}
        userId={isViewingOtherUser ? (viewingUserId || '') : (user?._id || '')}
        userName={isViewingOtherUser ? (viewingUser?.name || '') : (user?.name || '')}
      />

      {/* Resume View Modal */}
      {showResumeModal && profile.resumes && profile.resumes.length > 0 && (() => {
        // Sort resumes by uploadedAt date (newest first) and get the latest
        const sortedResumes = [...profile.resumes].sort((a: any, b: any) => {
          const dateA = new Date(a.uploadedAt || 0).getTime()
          const dateB = new Date(b.uploadedAt || 0).getTime()
          return dateB - dateA
        })
        const latestResume = sortedResumes[0]

        if (!latestResume) return null

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md overflow-y-auto p-4 animate-in fade-in duration-300">
            <div className="w-full max-w-5xl bg-surface-light dark:bg-surface-dark rounded-3xl shadow-2xl max-h-[90vh] overflow-hidden border border-border-light/20 dark:border-border-dark/20 animate-in slide-in-from-bottom-4 duration-300 flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border-light/30 dark:border-border-dark/30 bg-gradient-to-r from-surface-light to-surface-light/95 dark:from-surface-dark dark:to-surface-dark/95 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <FileText className="text-primary" size={20} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                      Resume Preview
                    </h2>
                    <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      {latestResume.fileName || `${profile.name}'s Resume`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={async () => {
                      try {
                        const fileName = latestResume.fileName || `${profile.name}_Resume.pdf`
                        if (latestResume.url.startsWith('data:')) {
                          // For data URLs, create a link and click it
                          const link = document.createElement('a')
                          link.href = latestResume.url
                          link.download = fileName
                          document.body.appendChild(link)
                          link.click()
                          document.body.removeChild(link)
                        } else {
                          // For Cloudinary/external URLs, fetch as blob to force proper filename
                          const response = await fetch(latestResume.url)
                          const blob = await response.blob()
                          const blobUrl = URL.createObjectURL(blob)
                          const link = document.createElement('a')
                          link.href = blobUrl
                          link.download = fileName
                          document.body.appendChild(link)
                          link.click()
                          document.body.removeChild(link)
                          URL.revokeObjectURL(blobUrl)
                        }
                      } catch (err) {
                        // Fallback: open in new tab
                        window.open(latestResume.url, '_blank')
                      }
                    }}
                    className="px-4 py-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-all duration-200 font-medium flex items-center gap-2"
                  >
                    <ExternalLink size={16} />
                    Download
                  </button>
                  <button
                    onClick={() => setShowResumeModal(false)}
                    className="p-3 rounded-xl hover:bg-background-light dark:hover:bg-background-dark transition-all duration-200 hover:scale-105 group"
                  >
                    <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark group-hover:text-text_primary-light dark:group-hover:text-text_primary-dark transition-colors" />
                  </button>
                </div>
              </div>

              {/* Resume Content */}
              <div className="flex-1 overflow-y-auto p-6 bg-background-light/50 dark:bg-background-dark/50">
                {latestResume.url.startsWith('data:') ? (
                  /* Data URL — embed directly in iframe */
                  <iframe
                    src={latestResume.url}
                    className="w-full h-full min-h-[600px] rounded-xl border border-border-light/50 dark:border-border-dark/50"
                    title="Resume Preview"
                  />
                ) : latestResume.url.includes('cloudinary') || latestResume.url.match(/^https?:\/\//) ? (
                  /* Cloudinary / external URL — use Google Docs Viewer for PDF preview */
                  <iframe
                    src={`https://docs.google.com/gview?url=${encodeURIComponent(latestResume.url)}&embedded=true`}
                    className="w-full h-full min-h-[600px] rounded-xl border border-border-light/50 dark:border-border-dark/50 bg-white"
                    title="Resume Preview"
                  />
                ) : (
                  <div className="w-full h-full min-h-[600px] rounded-xl border border-border-light/50 dark:border-border-dark/50 bg-white dark:bg-gray-800 flex items-center justify-center">
                    <div className="text-center p-8">
                      <FileText className="text-primary mx-auto mb-4" size={64} />
                      <p className="text-text_primary-light dark:text-text_primary-dark font-semibold mb-2">
                        Resume Preview
                      </p>
                      <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
                        Click the download button above to view the resume
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })()}

      {/* Image Viewer Modal */}
      {showImageViewer && viewerImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-sm animate-in fade-in duration-300"
          onClick={() => {
            setShowImageViewer(false)
            setViewerImage(null)
          }}
        >
          <div className="relative w-full h-full flex items-center justify-center p-2 md:p-4">
            {/* Close Button */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowImageViewer(false)
                setViewerImage(null)
              }}
              className="absolute top-4 right-4 z-10 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full transition-all duration-200 hover:scale-110 group"
            >
              <X size={24} className="text-white" />
            </button>

            {/* Image Type Label */}
            <div className="absolute top-4 left-4 z-10 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-sm font-medium">
              {viewerImage.type === 'profile' ? '👤 Profile Picture' : '🖼️ Banner Image'}
            </div>

            {/* Image Container */}
            <div
              className="relative w-full h-full flex items-center justify-center animate-in zoom-in-95 duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={viewerImage.url}
                alt={viewerImage.type === 'profile' ? 'Profile Picture' : 'Banner Image'}
                className={`${viewerImage.type === 'profile'
                  ? 'max-w-[90vw] max-h-[90vh] rounded-2xl'
                  : 'w-[95vw] h-[95vh] rounded-xl'
                  } object-contain shadow-2xl`}
              />
            </div>

            {/* Click outside hint */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-sm font-medium">
              Click anywhere to close
            </div>
          </div>
        </div>
      )}
    </div>
  )
}