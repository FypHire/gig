'use client'

import React, { useState, useEffect } from 'react'
import { ArrowLeft, MapPin, Calendar, Link2, ExternalLink, Play, Pause, Code, Star, MessageSquare, Users, UserCheck, Building } from 'lucide-react'
import SocialPost from './SocialPost'
import FollowButton from './FollowButton'
import FollowersModal from './FollowersModal'
import { followApi } from '../../utils/api'

interface PublicProfileProps {
  userId: string
  onBack: () => void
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

export default function PublicProfile({ userId, onBack }: PublicProfileProps) {
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('posts')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [showFollowersModal, setShowFollowersModal] = useState(false)
  const [showFollowingModal, setShowFollowingModal] = useState(false)

  // Load user profile data
  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/users/${userId}/public?limit=10&page=${page}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load profile')
        }

        if (page === 1) {
          setUser(data.user)
          setPosts(data.posts)
        } else {
          setPosts(prev => [...prev, ...data.posts])
        }

        setHasMore(data.pagination.page < data.pagination.pages)
      } catch (error) {
        console.error('Error loading profile:', error)
        setError(error instanceof Error ? error.message : 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [userId, page])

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

  const loadMorePosts = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1)
    }
  }

  if (loading && page === 1) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users size={40} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
            Loading Profile...
          </h2>
        </div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="w-full max-w-6xl mx-auto">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-8 text-center">
          <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users size={40} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
            Profile Not Found
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            {error || 'This user profile could not be found or is not public.'}
          </p>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    })
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors mb-6"
      >
        <ArrowLeft size={20} />
        Back
      </button>

      {/* Profile Header */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
        {/* Banner */}
        <div className="h-48 bg-gradient-to-r from-primary/20 to-accent/20 dark:from-primary/10 dark:to-accent/10 relative">
          {user.bannerImage ? (
            <img
              src={user.bannerImage}
              alt="Banner"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-primary/20 to-accent/20 dark:from-primary/10 dark:to-accent/10"></div>
          )}
        </div>

        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16 relative z-10">
            <div className="flex flex-col md:flex-row md:items-end gap-4">
              {/* Profile Picture */}
              <div className="w-32 h-32 bg-white dark:bg-gray-800 rounded-full border-4 border-white dark:border-gray-800 shadow-lg flex items-center justify-center">
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-3xl font-bold text-primary">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                  <h1 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
                    {user.name}
                  </h1>
                  {user.isProfessional && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                      <Building size={14} />
                      Professional
                    </span>
                  )}
                </div>
                
                <p className="text-text_secondary-light dark:text-text_secondary-dark mb-2">
                  @{user.email.split('@')[0]}
                </p>
                
                {user.bio && (
                  <p className="text-text_primary-light dark:text-text_primary-dark mb-3 max-w-md">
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
                <div className="flex flex-wrap gap-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                  {user.location && (
                    <div className="flex items-center gap-1">
                      <MapPin size={14} />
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
                      <Link2 size={14} />
                      Website
                    </a>
                  )}
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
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
                showCounts={true}
                onFollowChange={handleFollowChange}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between mt-6">
            <div className="flex gap-8 text-sm">
              <div 
                onClick={() => setShowFollowingModal(true)}
                className="flex items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer group"
              >
                <span className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors duration-200">
                  {user.stats.following}
                </span>
                <span className="text-text_secondary-light dark:text-text_secondary-dark font-medium">Following</span>
              </div>
              <div 
                onClick={() => setShowFollowersModal(true)}
                className="flex items-center gap-2 hover:scale-105 transition-transform duration-200 cursor-pointer group"
              >
                <span className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors duration-200">
                  {user.stats.followers}
                </span>
                <span className="text-text_secondary-light dark:text-text_secondary-dark font-medium">Followers</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50">
        <div className="flex border-b border-border-light dark:border-border-dark">
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-6 py-4 font-medium text-sm transition-colors ${
              activeTab === 'posts'
                ? 'text-primary border-b-2 border-primary'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
            }`}
          >
            Posts ({user.stats.posts})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'posts' && (
            <div className="space-y-6">
              {posts.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageSquare size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                    No posts yet
                  </h3>
                  <p className="text-text_secondary-light dark:text-text_secondary-dark">
                    {user.name} hasn't shared any posts yet.
                  </p>
                </div>
              ) : (
                <>
                  {posts.map((post) => (
                    <SocialPost 
                      key={post.id} 
                      post={post}
                      onDelete={(postId) => setPosts(prev => prev.filter(p => p.id !== postId))}
                    />
                  ))}
                  
                  {hasMore && (
                    <div className="text-center">
                      <button
                        onClick={loadMorePosts}
                        disabled={loading}
                        className="px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                      >
                        {loading ? 'Loading...' : 'Load More Posts'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Followers Modal */}
      <FollowersModal
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
        userId={user._id}
        userName={user.name}
        type="followers"
      />

      {/* Following Modal */}
      <FollowersModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        userId={user._id}
        userName={user.name}
        type="following"
      />
    </div>
  )
}
