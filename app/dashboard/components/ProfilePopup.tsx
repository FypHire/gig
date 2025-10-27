'use client'

import React, { useState, useEffect } from 'react'
import { X, MapPin, Calendar, Link2, ExternalLink, Users, UserCheck, Building, MessageSquare, ArrowLeft } from 'lucide-react'
import SocialPost from './SocialPost'
import FollowButton from './FollowButton'
import FollowersModal from './FollowersModal'
import { followApi } from '../../utils/api'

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
    followers: number
    following: number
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
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showFollowersModal, setShowFollowersModal] = useState(false)
  const [showFollowingModal, setShowFollowingModal] = useState(false)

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

  const handleFollowChange = (isFollowing: boolean, followerCount: number) => {
    if (user) {
      setUser(prev => prev ? {
        ...prev,
        stats: {
          ...prev.stats,
          followers: followerCount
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

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onClose}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              <X size={20} />
              Close
            </button>
            {onViewFullProfile && (
              <button
                onClick={() => {
                  onViewFullProfile(userId)
                  onClose()
                }}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm"
              >
                <ArrowLeft size={16} />
                View Full Profile
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : error || !user ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users size={32} className="text-red-500" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Profile Not Found
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                {error || 'This user profile could not be found or is not public.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Profile Header */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
                {/* Banner */}
                <div className="h-24 bg-gradient-to-r from-primary/20 to-accent/20 dark:from-primary/10 dark:to-accent/10 rounded-lg relative mb-4">
                  {user.bannerImage ? (
                    <img
                      src={user.bannerImage}
                      alt="Banner"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-primary/20 to-accent/20 dark:from-primary/10 dark:to-accent/10 rounded-lg"></div>
                  )}
                </div>

                {/* Profile Info */}
                <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-12 relative z-10">
                  <div className="flex flex-col md:flex-row md:items-end gap-4">
                    {/* Profile Picture */}
                    <div className="w-20 h-20 bg-white dark:bg-gray-800 rounded-full border-4 border-white dark:border-gray-800 shadow-lg flex items-center justify-center">
                      {user.profilePicture ? (
                        <img
                          src={user.profilePicture}
                          alt={user.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-xl font-bold text-primary">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* User Info */}
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                        <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                          {user.name}
                        </h1>
                        {user.isProfessional && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                            <Building size={10} />
                            Professional
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                        @{user.email.split('@')[0]}
                      </p>
                      
                      {user.bio && (
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-3 max-w-md">
                          {user.bio}
                        </p>
                      )}

                      {/* Professional Details */}
                      {user.isProfessional && user.professionalDetails && (
                        <div className="mb-3 p-3 bg-primary/5 dark:bg-primary/10 rounded-lg border border-primary/20">
                          <p className="text-sm font-medium text-primary">
                            {user.professionalDetails.designation} at {user.professionalDetails.companyName}
                          </p>
                          {user.professionalDetails.companyWebsite && (
                            <a
                              href={user.professionalDetails.companyWebsite}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-primary hover:underline"
                            >
                              {user.professionalDetails.companyWebsite}
                            </a>
                          )}
                        </div>
                      )}

                      {/* Location and Website */}
                      <div className="flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400">
                        {user.location && (
                          <div className="flex items-center gap-1">
                            <MapPin size={10} />
                            {user.location}
                          </div>
                        )}
                        {user.website && (
                          <a
                            href={user.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 hover:text-primary transition-colors"
                          >
                            <Link2 size={10} />
                            Website
                          </a>
                        )}
                        <div className="flex items-center gap-1">
                          <Calendar size={10} />
                          Joined {formatDate(user.joinedDate)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Follow Button */}
                  <div className="mt-4 md:mt-0">
                    <FollowButton
                      targetUserId={user._id}
                      targetUserName={user.name}
                      showCounts={false}
                      onFollowChange={handleFollowChange}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between mt-6">
                  <div className="flex gap-6 text-sm">
                    <div 
                      onClick={() => setShowFollowingModal(true)}
                      className="flex items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer group"
                    >
                      <span className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors duration-200">
                        {user.stats.following}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Following</span>
                    </div>
                    <div 
                      onClick={() => setShowFollowersModal(true)}
                      className="flex items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer group"
                    >
                      <span className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors duration-200">
                        {user.stats.followers}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Followers</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Posts Section */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Recent Posts ({user.stats.posts})
                  </h3>
                </div>
                <div className="p-4">
                  {posts.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                        <MessageSquare size={24} className="text-gray-400" />
                      </div>
                      <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        No posts yet
                      </h4>
                      <p className="text-gray-500 dark:text-gray-400">
                        {user.name} hasn't shared any posts yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {posts.map((post) => (
                        <SocialPost 
                          key={post.id} 
                          post={post} 
                          onViewUser={(userId) => {
                            // Close current popup and open new one
                            onClose()
                            // You could implement a way to open another popup here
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

        {/* Followers Modal */}
        <FollowersModal
          isOpen={showFollowersModal}
          onClose={() => setShowFollowersModal(false)}
          userId={user?._id || ''}
          userName={user?.name || ''}
          type="followers"
        />

        {/* Following Modal */}
        <FollowersModal
          isOpen={showFollowingModal}
          onClose={() => setShowFollowingModal(false)}
          userId={user?._id || ''}
          userName={user?.name || ''}
          type="following"
        />
      </div>
    </div>
  )
}
