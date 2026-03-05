'use client'

import React, { useState, useEffect } from 'react'
import { UserPlus, UserCheck, Loader2 } from 'lucide-react'
import { followApi } from '../../utils/api'
import { useUserStore as useUser } from '../../stores/userStore'

interface FollowButtonProps {
  targetUserId: string
  targetUserName: string
  className?: string
  showCounts?: boolean
  onFollowChange?: (isFollowing: boolean, followerCount: number) => void
}

export default function FollowButton({ 
  targetUserId, 
  targetUserName, 
  className = '',
  showCounts = false,
  onFollowChange
}: FollowButtonProps) {
  const { user } = useUser()
  const [isFollowing, setIsFollowing] = useState(false)
  const [followerCount, setFollowerCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  // Load follow status on component mount
  useEffect(() => {
    const loadFollowStatus = async () => {
      if (!user || !targetUserId) return
      
      try {
        setLoading(true)
        const response = await followApi.getFollowStatus(targetUserId, user._id)
        setIsFollowing(response.isFollowing)
        setFollowerCount(response.followerCount)
      } catch (error) {
        console.error('Failed to load follow status:', error)
      } finally {
        setLoading(false)
      }
    }

    loadFollowStatus()
  }, [targetUserId, user])

  const handleFollow = async () => {
    if (!user || !targetUserId || actionLoading) return

    try {
      setActionLoading(true)
      const response = await followApi.followUser(targetUserId, user._id)
      setIsFollowing(response.isFollowing)
      setFollowerCount(response.followerCount)
      
      if (onFollowChange) {
        onFollowChange(response.isFollowing, response.followerCount)
      }
    } catch (error) {
      console.error('Failed to toggle follow:', error)
      // Show user-friendly error message
      alert('Failed to follow/unfollow user. Please try again.')
    } finally {
      setActionLoading(false)
    }
  }

  // Don't show button if user is viewing their own profile
  if (!user || user._id === targetUserId) {
    return null
  }

  if (loading) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Loader2 size={16} className="animate-spin" />
        <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
          Loading...
        </span>
      </div>
    )
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <button
        onClick={handleFollow}
        disabled={actionLoading}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
          isFollowing
            ? 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            : 'bg-primary text-black hover:bg-primary/90 shadow-md hover:shadow-lg transform hover:scale-105'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {actionLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : isFollowing ? (
          <>
            <UserCheck size={16} />
            Following
          </>
        ) : (
          <>
            <UserPlus size={16} />
            Follow
          </>
        )}
      </button>
      
      {showCounts && (
        <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
          {followerCount} follower{followerCount !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}
