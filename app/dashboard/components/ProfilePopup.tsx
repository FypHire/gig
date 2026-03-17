'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { X, MapPin, Calendar, Link2, ExternalLink, Users, UserCheck, Building, MessageSquare } from 'lucide-react'
import SocialPost from './SocialPost'
import SyncButton from './SyncButton'
import SyncedUsersModal from './SyncedUsersModal'
import { useUserStore as useUser } from '../../stores/userStore'
import { usePostsStore } from '../../stores/postsStore'
import { syncApi } from '../../utils/api'

interface ProfilePopupProps {
  isOpen: boolean
  onClose: () => void
  userId: string
  onViewFullProfile?: (userId: string) => void
}

interface User {
  _id: string
  name: string
  email: string
  username?: string
  bio: string
  location: string
  website: string
  profilePicture: string
  bannerImage: string
  joinedDate: string
  isProfessional: boolean
  professionalDetails?: {
    companyName: string
    designation: string
    companyWebsite?: string
  }
  stats: {
    synced: number
    posts: number
  }
}

interface Post {
  id: string
  author: string
  username: string
  content: string
  postType?: 'post' | 'job' | 'gig'
  commentsEnabled?: boolean
  createdAt: Date
  likes: number
  comments: number
  image?: string
  hashtags?: string[]
  title?: string
  company?: string
  location?: string
  salary?: string
  type?: string
  description?: string
}

export default function ProfilePopup({ isOpen, onClose, userId, onViewFullProfile }: ProfilePopupProps) {
  const router = useRouter()
  const { user: currentUser } = useUser()
  const { loadSavedPosts, loadLikeStatuses } = usePostsStore()
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showSyncedModal, setShowSyncedModal] = useState(false)

  // Load user profile data
  useEffect(() => {
    if (isOpen && userId) {
      loadProfile()
    }
  }, [isOpen, userId])

  const loadProfile = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`/api/users/${userId}/public?limit=5&page=1`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load profile')
      }

      setUser(data.user)
      setPosts(data.posts)
    } catch (error) {
      console.error('Error loading profile:', error)
      setError(error instanceof Error ? error.message : 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  // Preload postsStore cache when component mounts (not after posts load)
  useEffect(() => {
    if (!currentUser) return

    // Load all saved posts once for caching - EAGERLY on mount
    loadSavedPosts(currentUser._id)
  }, [currentUser, loadSavedPosts])

  // Load like statuses when posts are available
  const postIdsString = useMemo(() => 
    posts.map(p => p.id).join(','), 
    [posts.length, posts[0]?.id, posts[posts.length - 1]?.id]
  )
  
  useEffect(() => {
    if (!currentUser || posts.length === 0) return

    // Load like statuses for all visible posts
    const postIds = posts.map(p => p.id)
    loadLikeStatuses(postIds, currentUser._id)
  }, [currentUser, postIdsString, loadLikeStatuses]) // Only re-run if post IDs change

  const handleSyncChange = (isSynced: boolean, syncCount: number) => {
    if (user) {
      setUser(prev => prev ? {
        ...prev,
        stats: {
          ...prev.stats,
          synced: syncCount
        }
      } : null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    })
  }

  const handleViewFullProfile = () => {
    if (!user) return
    
    // Get username from user object or fallback to email prefix
    const username = user.username || user.email.split('@')[0]
    
    // Close the modal
    onClose()
    
    // Navigate to the profile page
    router.push(`/profile/${username}`)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xl" onClick={onClose}></div>
      <div className="relative bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl border border-border-light/50 dark:border-border-dark/50 w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border-light/50 dark:border-border-dark/50 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-sm">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors text-sm"
          >
            <X size={18} />
            Close
          </button>
          <button
            onClick={handleViewFullProfile}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold text-sm shadow-lg shadow-primary/20 hover:shadow-primary/30"
          >
            <ExternalLink size={14} />
            View Profile
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : error || !user ? (
            <div className="text-center py-16 px-6">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users size={28} className="text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                Profile Not Found
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                {error || 'This user profile could not be found or is not public.'}
              </p>
            </div>
          ) : (
            <div>
              {/* Banner & Profile Picture Section */}
              <div className="relative">
                {/* Banner */}
                <div className="h-28 bg-gradient-to-br from-primary/30 via-accent/20 to-primary/40 overflow-hidden">
                  {user.bannerImage ? (
                    <img
                      src={user.bannerImage}
                      alt="Banner"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/30 via-accent/20 to-primary/40"></div>
                  )}
                </div>

                {/* Profile Picture - Overlapping Banner */}
                <div className="absolute -bottom-10 left-5">
                  <div className="w-20 h-20 bg-surface-light dark:bg-surface-dark rounded-full border-4 border-surface-light dark:border-surface-dark shadow-xl">
                    {user.profilePicture ? (
                      <img
                        src={user.profilePicture}
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                        <span className="text-2xl font-bold text-black">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Sync Button - Top Right of Banner */}
                <div className="absolute bottom-3 right-4">
                  <SyncButton
                    targetUserId={user._id}
                    targetUserName={user.name}
                    showCounts={false}
                    onSyncChange={handleSyncChange}
                  />
                </div>
              </div>

              {/* User Info */}
              <div className="px-5 pt-14 pb-5">
                {/* Name & Badges */}
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
                    {user.name}
                  </h2>
                  {user.isProfessional && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/15 text-primary rounded-full text-xs font-semibold">
                      <Building size={10} />
                      Professional
                    </span>
                  )}
                </div>

                {/* Username */}
                <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm mb-3">
                  @{(user as any).username || user.email?.split('@')[0] || user.name?.toLowerCase().replace(/\s+/g, '.') || 'user'}
                </p>

                {/* Bio */}
                {user.bio && (
                  <p className="text-text_primary-light dark:text-text_primary-dark text-sm leading-relaxed mb-4">
                    {user.bio}
                  </p>
                )}

                {/* Professional Details */}
                {user.isProfessional && user.professionalDetails && (
                  <div className="mb-4 p-3 bg-primary/5 dark:bg-primary/10 rounded-xl border border-primary/20">
                    <div className="flex items-center gap-2 text-sm">
                      <Building size={14} className="text-primary" />
                      <span className="font-medium text-text_primary-light dark:text-text_primary-dark">
                        {user.professionalDetails.designation}
                      </span>
                      <span className="text-text_secondary-light dark:text-text_secondary-dark">at</span>
                      <span className="font-medium text-primary">
                        {user.professionalDetails.companyName}
                      </span>
                    </div>
                  </div>
                )}

                {/* Meta Info Grid */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {user.location && (
                    <div className="flex items-center gap-2 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <div className="w-7 h-7 rounded-lg bg-background-light dark:bg-background-dark flex items-center justify-center">
                        <MapPin size={14} className="text-primary" />
                      </div>
                      <span className="truncate">{user.location}</span>
                    </div>
                  )}
                  {user.website && (
                    <a
                      href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors"
                    >
                      <div className="w-7 h-7 rounded-lg bg-background-light dark:bg-background-dark flex items-center justify-center">
                        <Link2 size={14} className="text-primary" />
                      </div>
                      <span className="truncate">Website</span>
                    </a>
                  )}
                  <div className="flex items-center gap-2 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="w-7 h-7 rounded-lg bg-background-light dark:bg-background-dark flex items-center justify-center">
                      <Calendar size={14} className="text-primary" />
                    </div>
                    <span className="truncate">Joined {formatDate(user.joinedDate)}</span>
                  </div>
                </div>

                {/* Stats */}
                <div
                  onClick={() => setShowSyncedModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-background-light dark:bg-background-dark rounded-xl cursor-pointer hover:bg-border-light/50 dark:hover:bg-border-dark/50 transition-colors group"
                >
                  <UserCheck size={16} className="text-primary" />
                  <span className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors">
                    {user.stats.synced}
                  </span>
                  <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">Sync</span>
                </div>
              </div>

              {/* Recent Posts Section */}
              <div className="border-t border-border-light/50 dark:border-border-dark/50">
                <div className="px-5 py-4 bg-background-light/50 dark:bg-background-dark/50">
                  <h3 className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark flex items-center gap-2">
                    <MessageSquare size={16} className="text-primary" />
                    Recent Posts
                    <span className="text-xs font-normal text-text_secondary-light dark:text-text_secondary-dark">
                      ({user.stats.posts})
                    </span>
                  </h3>
                </div>
                <div className="px-5 py-4">
                  {posts.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-14 h-14 bg-background-light dark:bg-background-dark rounded-full flex items-center justify-center mx-auto mb-3">
                        <MessageSquare size={24} className="text-text_secondary-light dark:text-text_secondary-dark" />
                      </div>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        No posts yet
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {posts.map((post) => (
                        <SocialPost
                          key={post.id}
                          post={post}
                          onViewUser={(userId) => {
                            onClose()
                            console.log('View user:', userId)
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Synced Users Modal */}
        <SyncedUsersModal
          isOpen={showSyncedModal}
          onClose={() => setShowSyncedModal(false)}
          userId={user?._id || ''}
          userName={user?.name || ''}
        />
      </div>
    </div>
  )
}
