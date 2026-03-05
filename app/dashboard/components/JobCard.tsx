'use client'

import React, { useState, useEffect } from 'react'
import { Map, Clock, Heart, MessageCircle, Bookmark, Share2 } from 'lucide-react'
import { timeAgo } from '../../utils/dateUtils'
import { useUserStore as useUser } from '../../stores/userStore'
import ShareModal from './ShareModal'

interface Job {
  id: string
  title: string
  company: string
  type: string
  location: string
  shortDescription: string
  skillsRequired: string[]
  salary: string
  hashtags: string[]
  createdAt: Date
  matchPercentage: number
  likeCount?: number
  commentCount?: number
}

interface JobCardProps {
  job: Job & { postedBy?: string }
  onClick: () => void
  onViewUser?: (userId: string) => void
  isFirst?: boolean
}

export default function JobCard({ job, onClick, onViewUser, isFirst }: JobCardProps) {
  const { user } = useUser()
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(job.likeCount || 0) // Initialize from job prop
  const [commentCount, setCommentCount] = useState(job.commentCount || 0) // Initialize from job prop
  const [showComments, setShowComments] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loadingComments, setLoadingComments] = useState(false)

  // Load like status on component mount - ALWAYS from API
  // Comment count is already in job object, no need to fetch separately
  useEffect(() => {
    const loadLikeStatus = async () => {
      try {
        const jobId = job.id || (job as any)._id
        const url = user?._id
          ? `/api/jobs/${jobId}/like?userId=${user._id}`
          : `/api/jobs/${jobId}/like`

        const response = await fetch(url)
        const data = await response.json()

        if (data.success) {
          setLikeCount(data.likeCount || 0)
          if (user) {
            setIsLiked(data.isLiked || false)
          }
        }
      } catch (error) {
        console.error('Failed to load like status:', error)
        setLikeCount(job.likeCount || 0)
        setIsLiked(false)
      }
    }

    loadLikeStatus()
  }, [job.id || (job as any)._id, user?._id, job.likeCount])

  // Like functionality - Save to backend
  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) {
      // Show login prompt or redirect
      window.location.href = '/'
      return
    }

    // Optimistic update
    const newLikedState = !isLiked
    setIsLiked(newLikedState)
    setLikeCount(prev => newLikedState ? prev + 1 : prev - 1)

    try {
      const jobId = job.id || (job as any)._id
      const response = await fetch(`/api/jobs/${jobId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      })
      const data = await response.json()

      if (data.success) {
        setIsLiked(data.isLiked)
        setLikeCount(data.likeCount)
      } else {
        // Revert on error
        setIsLiked(!newLikedState)
        setLikeCount(prev => newLikedState ? prev - 1 : prev + 1)
      }
    } catch (error) {
      console.error('Failed to like job:', error)
      // Revert on error
      setIsLiked(!newLikedState)
      setLikeCount(prev => newLikedState ? prev - 1 : prev + 1)
    }
  }

  // 🔄 BACKEND: Save functionality
  // API Endpoint: POST /api/users/[userId]/saved
  // Request body: { postId: string, postType: 'job' }
  // Response: { saved: boolean }
  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) {
      // Show login prompt or redirect
      window.location.href = '/'
      return
    }

    // Optimistic update
    const newSavedState = !isSaved
    setIsSaved(newSavedState)

    try {
      const jobId = job.id || (job as any)._id
      const response = await fetch(`/api/users/${user._id}/saved`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: jobId, type: 'job' })
      })
      const data = await response.json()

      if (data.success) {
        setIsSaved(data.isSaved)
      } else {
        // Revert on failure
        setIsSaved(!newSavedState)
      }
    } catch (error) {
      console.error('Failed to save job:', error)
      // Revert on failure
      setIsSaved(!newSavedState)
    }
  }

  const handleComment = (e: React.MouseEvent) => {
    e.stopPropagation()
    const newShowComments = !showComments
    setShowComments(newShowComments)
    if (newShowComments && comments.length === 0) {
      loadComments()
    }
  }

  // Load comments for this job from API
  const loadComments = async () => {
    try {
      setLoadingComments(true)
      const jobId = job.id || (job as any)._id
      const response = await fetch(`/api/jobs/${jobId}/comments`)
      const data = await response.json()

      if (data.success) {
        let commentsWithLikes = data.comments || []

        // Load like status for each comment if user is logged in
        if (user?._id) {
          commentsWithLikes = await Promise.all(
            commentsWithLikes.map(async (comment: any) => {
              try {
                const commentId = comment.id || comment._id?.toString() || comment._id
                const likeResponse = await fetch(`/api/jobs/${jobId}/comments/${commentId}/like?userId=${user._id}`)
                const likeData = await likeResponse.json()

                if (likeData.success) {
                  return {
                    ...comment,
                    isLiked: likeData.isLiked || false,
                    likeCount: likeData.likeCount || 0
                  }
                }
              } catch (error) {
                console.error('Failed to load comment like status:', error)
              }
              return {
                ...comment,
                isLiked: false,
                likeCount: comment.likeCount || 0
              }
            })
          )
        }

        setComments(commentsWithLikes)
        setCommentCount(data.totalCount || 0)
      }
    } catch (error) {
      console.error('Failed to load comments:', error)
    } finally {
      setLoadingComments(false)
    }
  }

  // Submit new comment to API
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setSubmitting(true)
    try {
      const jobId = job.id || (job as any)._id
      const response = await fetch(`/api/jobs/${jobId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user._id,
          content: newComment.trim()
        })
      })

      const data = await response.json()

      if (data.success && data.data) {
        // Add the new comment to the list
        setComments([data.data, ...comments])
        setCommentCount(prev => prev + 1)
        setNewComment('')
      } else {
        console.error('Failed to post comment:', data.error)
      }
    } catch (error) {
      console.error('Failed to post comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Handle comment like
  const handleCommentLike = async (e: React.MouseEvent, commentId: string, currentLiked: boolean, currentLikeCount: number) => {
    e.stopPropagation()
    if (!user) {
      window.location.href = '/'
      return
    }

    // Optimistic update
    const newLikedState = !currentLiked
    const commentIdStr = commentId.toString()
    setComments(comments.map(comment => {
      const cId = comment.id || comment._id?.toString() || comment._id
      return cId === commentIdStr
        ? { ...comment, isLiked: newLikedState, likeCount: newLikedState ? currentLikeCount + 1 : currentLikeCount - 1 }
        : comment
    }))

    try {
      const jobId = job.id || (job as any)._id
      const response = await fetch(`/api/jobs/${jobId}/comments/${commentId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      })

      const data = await response.json()

      if (data.success) {
        // Update with actual data from server
        const commentIdStr = commentId.toString()
        setComments(comments.map(comment => {
          const cId = comment.id || comment._id?.toString() || comment._id
          return cId === commentIdStr
            ? { ...comment, isLiked: data.isLiked, likeCount: data.likeCount }
            : comment
        }))
      } else {
        // Revert on error
        const commentIdStr = commentId.toString()
        setComments(comments.map(comment => {
          const cId = comment.id || comment._id?.toString() || comment._id
          return cId === commentIdStr
            ? { ...comment, isLiked: currentLiked, likeCount: currentLikeCount }
            : comment
        }))
      }
    } catch (error) {
      console.error('Failed to like comment:', error)
      // Revert on error
      const commentIdStr = commentId.toString()
      setComments(comments.map(comment => {
        const cId = comment.id || comment._id?.toString() || comment._id
        return cId === commentIdStr
          ? { ...comment, isLiked: currentLiked, likeCount: currentLikeCount }
          : comment
      }))
    }
  }

  const getTimeAgo = (dateString: string) => {
    const now = new Date()
    const posted = new Date(dateString)
    const diffInSeconds = Math.floor((now.getTime() - posted.getTime()) / 1000)

    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`
    return `${Math.floor(diffInSeconds / 86400)}d`
  }

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowShare(true)
  }


  return (
    <>
      <div className="bg-surface-light dark:bg-surface-dark border-b border-border-light/50 dark:border-border-dark/50 p-3 md:p-4 hover:bg-background-light/50 dark:hover:bg-background-dark/50 transition-all duration-200">
        {/* Main Job Content */}
        <div onClick={onClick} className="cursor-pointer">
          <div className="flex gap-3">
            {/* Avatar */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (onViewUser && (job as any).postedBy) {
                  onViewUser((job as any).postedBy)
                }
              }}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 hover:scale-105 transition-transform duration-200 cursor-pointer"
            >
              <span className="text-base font-bold text-white">
                {job.company ? job.company[0].toUpperCase() : 'J'}
              </span>
            </button>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    if (onViewUser && (job as any).postedBy) {
                      onViewUser((job as any).postedBy)
                    }
                  }}
                  className="font-bold text-sm text-text_primary-light dark:text-text_primary-dark hover:underline hover:text-primary transition-colors cursor-pointer"
                >
                  {job.company || 'Company Name'}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    if (onViewUser && (job as any).postedBy) {
                      onViewUser((job as any).postedBy)
                    }
                  }}
                  className="text-xs text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors cursor-pointer"
                >
                  @{job.company ? job.company.toLowerCase().replace(/\s+/g, '') : 'company'}
                </button>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                  {timeAgo(job.createdAt)}
                </span>
              </div>

              {/* Job Post */}
              <div className="mb-2">
                <h2 className="text-sm md:text-base font-semibold text-text_primary-light dark:text-text_primary-dark mb-1">
                  {job.title}
                </h2>
                <p className="text-sm text-text_primary-light dark:text-text_primary-dark line-clamp-2 mb-2">
                  {job.shortDescription}
                </p>

                {/* Meta Info */}
                <div className="flex items-center gap-2 text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">
                  <span>📍 {job.location}</span>
                  <span>·</span>
                  <span>💼 {job.type}</span>
                  <span>·</span>
                  <span className="text-green-700 dark:text-accent-dark font-semibold">💰 {job.salary}</span>
                </div>

                {/* Skills as hashtags */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {(job.skillsRequired || []).slice(0, 4).map((skill: string) => (
                    <span key={skill} className="text-xs text-blue-600 dark:text-primary hover:underline">
                      #{skill}
                    </span>
                  ))}
                  {(job.skillsRequired || []).length > 4 && (
                    <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                      +{(job.skillsRequired || []).length - 4}
                    </span>
                  )}
                </div>

                {/* Match Badge */}
                <div className="inline-flex items-center gap-1 bg-purple-100 dark:bg-primary/10 text-purple-700 dark:text-primary text-xs font-bold px-2 py-0.5 rounded-full">
                  ✨ {job.matchPercentage}% match
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleComment}
                    className="flex items-center gap-1 transition-colors group p-1.5 rounded-full text-text_secondary-light dark:text-text_secondary-dark hover:text-primary hover:bg-primary/10"
                    title="View job details and comments"
                  >
                    <MessageCircle size={16} className="group-hover:scale-110 transition-transform" />
                    <span className="text-xs">{commentCount}</span>
                  </button>

                  <button
                    onClick={handleLike}
                    className={`flex items-center gap-1 transition-colors group p-1.5 rounded-full ${isLiked ? 'text-red-500 hover:bg-red-500/10' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 hover:bg-red-500/10'
                      }`}
                  >
                    <Heart
                      size={16}
                      className={`group-hover:scale-110 transition-transform ${isLiked ? 'fill-current' : ''}`}
                    />
                    <span className="text-xs">{likeCount}</span>
                  </button>

                  <button
                    onClick={handleShare}
                    className="flex items-center gap-1 text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-accent-dark transition-colors group p-1.5 hover:bg-blue-100 dark:hover:bg-accent-dark/10 rounded-full"
                  >
                    <Share2
                      size={16}
                      className="group-hover:scale-110 transition-transform"
                    />
                  </button>

                  <button
                    onClick={handleSave}
                    className={`flex items-center gap-1 transition-colors group p-1.5 rounded-full ${isSaved ? 'text-blue-600 dark:text-accent-dark hover:bg-blue-100 dark:hover:bg-accent-dark/10' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-accent-dark hover:bg-blue-100 dark:hover:bg-accent-dark/10'
                      }`}
                  >
                    <Bookmark
                      size={16}
                      className={`group-hover:scale-110 transition-transform ${isSaved ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Inline Comments Section */}
          {showComments && (
            <div className="mt-4 border-t border-border-light dark:border-border-dark pt-4">
              {/* Comment Input */}
              {!user ? (
                <div className="mb-4 p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-primary/20 dark:to-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white dark:text-primary font-medium text-xs">U</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-text_primary-light dark:text-text_primary-dark font-medium text-sm mb-1">
                        Want to ask about this job?
                      </p>
                      <p className="text-text_secondary-light dark:text-text_secondary-dark text-xs mb-3">
                        Login to comment and engage with the community.
                      </p>
                      <button
                        onClick={() => window.location.href = '/'}
                        className="px-3 py-1.5 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm"
                      >
                        Login to Comment
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitComment} className="mb-4">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-primary/20 dark:to-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white dark:text-primary font-medium text-xs">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Ask about this job..."
                        className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none text-sm"
                        rows={2}
                      />
                      <div className="flex justify-end mt-2">
                        <button
                          type="submit"
                          disabled={!newComment.trim() || submitting}
                          className="px-3 py-1.5 bg-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                        >
                          {submitting ? 'Posting...' : 'Post'}
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              )}

              {/* Comments List */}
              <div className="space-y-3">
                {loadingComments ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      Loading comments...
                    </p>
                  </div>
                ) : (
                  comments.map((comment) => {
                    const commentId = comment.id || comment._id?.toString() || comment._id
                    const isLiked = comment.isLiked || false
                    const likeCount = comment.likeCount || 0

                    return (
                      <div key={commentId || `comment-${Math.random()}`} className="flex gap-3">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-accent-dark/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-blue-700 dark:text-accent-dark font-medium text-xs">
                            {(comment.author || comment.postedBy?.name || 'U').charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="bg-background-light dark:bg-background-dark rounded-lg px-3 py-2">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-sm text-text_primary-light dark:text-text_primary-dark">
                                {comment.author || comment.postedBy?.name || 'Unknown'}
                              </span>
                              <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                {getTimeAgo(comment.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm text-text_primary-light dark:text-text_primary-dark mb-2">
                              {comment.content}
                            </p>
                            {/* Comment Like Button */}
                            <button
                              onClick={(e) => handleCommentLike(e, commentId, isLiked, likeCount)}
                              className={`flex items-center gap-1 transition-colors group text-xs ${isLiked
                                ? 'text-red-500 hover:bg-red-500/10'
                                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 hover:bg-red-500/10'
                                } px-2 py-1 rounded-full`}
                            >
                              <Heart
                                size={12}
                                className={`group-hover:scale-110 transition-transform ${isLiked ? 'fill-current' : ''}`}
                              />
                              <span>{likeCount > 0 ? likeCount : ''}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}

                {!loadingComments && comments.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      No comments yet. Ask questions about this job!
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Share Modal */}
      <ShareModal
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        postId={job.id || (job as any)._id}
        postType="job"
        title={job.title}
      />

    </>
  )
}
