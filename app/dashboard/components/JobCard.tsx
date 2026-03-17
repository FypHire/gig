'use client'

import React, { useState, useEffect } from 'react'
import { Map, Clock, Heart, MessageCircle, Bookmark, Share2 } from 'lucide-react'
import { timeAgo } from '../../utils/dateUtils'
import { useUserStore as useUser } from '../../stores/userStore'
import { usePostsStore } from '../../stores/postsStore'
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
  job: Job & { postedBy?: any; postedByOrganization?: any }
  onClick: () => void
  onViewUser?: (userId: string) => void
  isFirst?: boolean
}

export default function JobCard({ job, onClick, onViewUser, isFirst }: JobCardProps) {
  const { user } = useUser()
  const { getJobLikeStatus, toggleJobLike } = usePostsStore()
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(job.likeCount || 0) // Initialize from job prop
  const [commentCount, setCommentCount] = useState(job.commentCount || 0) // Initialize from job prop
  const [showComments, setShowComments] = useState(false)
  const [showAllComments, setShowAllComments] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loadingComments, setLoadingComments] = useState(false)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [commentLikes, setCommentLikes] = useState<Record<string, boolean>>({})

  // Load like status from store cache only (no fallback API calls!)
  useEffect(() => {
    const jobId = job.id || (job as any)._id
    const cachedStatus = getJobLikeStatus(jobId)
    if (cachedStatus) {
      setIsLiked(cachedStatus.isLiked)
      setLikeCount(cachedStatus.likeCount)
    }
    // Parent components handle loading cache - no fallback needed
  }, [job.id || (job as any)._id, getJobLikeStatus])

  // Like functionality using Zustand store
  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) {
      window.location.href = '/'
      return
    }

    try {
      const jobId = job.id || (job as any)._id
      const newStatus = await toggleJobLike(jobId, user._id)
      setIsLiked(newStatus.isLiked)
      setLikeCount(newStatus.likeCount)
    } catch (error) {
      console.error('Failed to like job:', error)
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
        body: JSON.stringify({ userId: user._id, content: newComment.trim() })
      })
      const data = await response.json()
      if (data.success && data.data) {
        setComments([{ ...data.data, replies: [] }, ...comments])
        setCommentCount(prev => prev + 1)
        setNewComment('')
      }
    } catch (error) {
      console.error('Failed to post comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Submit reply
  const handleSubmitReply = async (commentId: string) => {
    if (!replyText.trim() || !user) return
    setSubmitting(true)
    try {
      const jobId = job.id || (job as any)._id
      const response = await fetch(`/api/jobs/${jobId}/comments/${commentId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id, content: replyText.trim() })
      })
      const data = await response.json()
      if (data.success && data.data) {
        setComments(comments.map(c => {
          const cId = c.id || c._id?.toString()
          if (cId === commentId) {
            return { ...c, replies: [...(c.replies || []), data.data] }
          }
          return c
        }))
        setReplyText('')
        setReplyingTo(null)
      }
    } catch (error) {
      console.error('Failed to post reply:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Handle comment like
  const handleCommentLike = async (commentId: string) => {
    if (!user) return
    const jobId = job.id || (job as any)._id
    const isLiked = commentLikes[commentId] || false
    setCommentLikes(prev => ({ ...prev, [commentId]: !isLiked }))
    setComments(comments.map(c => {
      const cId = c.id || c._id?.toString()
      if (cId === commentId) return { ...c, likeCount: isLiked ? (c.likeCount || 1) - 1 : (c.likeCount || 0) + 1 }
      return c
    }))
    try {
      const response = await fetch(`/api/jobs/${jobId}/comments/${commentId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      })
      const data = await response.json()
      if (data.success) {
        setCommentLikes(prev => ({ ...prev, [commentId]: data.isLiked }))
        setComments(prev => prev.map(c => {
          const cId = c.id || c._id?.toString()
          return cId === commentId ? { ...c, likeCount: data.likeCount } : c
        }))
      }
    } catch (error) {
      // revert
      setCommentLikes(prev => ({ ...prev, [commentId]: isLiked }))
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
            {/* Avatar — org logo or letter */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                const org = (job as any).postedByOrganization
                if (org?.slug) {
                  window.location.href = `/org/${org.slug}`
                } else if (onViewUser && (job as any).postedBy?._id) {
                  onViewUser((job as any).postedBy._id)
                }
              }}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 hover:scale-105 transition-transform duration-200 cursor-pointer overflow-hidden"
            >
              {(job as any).postedByOrganization?.profilePicture ? (
                <img src={(job as any).postedByOrganization.profilePicture} alt={(job as any).postedByOrganization.name} className="w-full h-full object-cover" />
              ) : (job as any).postedBy?.profilePicture ? (
                <img src={(job as any).postedBy.profilePicture} alt={(job as any).postedBy.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-base font-bold text-white">
                  {((job as any).postedByOrganization?.name || job.company || 'J')[0].toUpperCase()}
                </span>
              )}
            </button>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    const org = (job as any).postedByOrganization
                    if (org?.slug) {
                      window.location.href = `/org/${org.slug}`
                    } else if (onViewUser && (job as any).postedBy?._id) {
                      onViewUser((job as any).postedBy._id)
                    }
                  }}
                  className="font-bold text-sm text-text_primary-light dark:text-text_primary-dark hover:underline hover:text-primary transition-colors cursor-pointer"
                >
                  {(job as any).postedByOrganization?.name || job.company || 'Company'}
                </button>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                  {timeAgo(job.createdAt)}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-accent-dark/20 text-blue-700 dark:text-accent-dark">
                  💼 Job
                </span>
              </div>
              {/* Poster's role */}
              {((job as any).postedBy?.name || (job as any).postedBy?.professionalDetails?.designation) && (
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-1">
                  {(job as any).postedBy?.professionalDetails?.designation
                    ? `${(job as any).postedBy.professionalDetails.designation} · ${(job as any).postedBy.name}`
                    : (job as any).postedBy?.name}
                </p>
              )}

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

          {/* Inline Comments Section — thread style (same as SocialPost) */}
          {showComments && (
            <div className="mt-4 border-t border-border-light dark:border-border-dark pt-4">
              {/* Comment Input */}
              <form onSubmit={handleSubmitComment} className="mb-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-primary/20 dark:to-primary/10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {user?.profilePicture ? (
                      <img src={user.profilePicture} alt={user.name || 'User'} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white dark:text-primary font-medium text-xs">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Write a comment..."
                      className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none text-sm"
                      rows={2}
                    />
                    <div className="flex justify-end mt-2">
                      <button
                        type="submit"
                        disabled={!newComment.trim() || submitting}
                        className="px-3 py-1.5 bg-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm flex items-center gap-2"
                      >
                        {submitting ? <div className="w-3 h-3 border border-black/20 border-t-black rounded-full animate-spin" /> : 'Post'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Comments List — thread style */}
              <div className="space-y-0">
                {loadingComments ? (
                  <div className="flex items-center justify-center py-6">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : (() => {
                  const displayed = showAllComments ? comments : comments.slice(0, 1)
                  return (
                    <>
                      {displayed.map((comment) => {
                        const commentId = comment.id || comment._id?.toString()
                        const isLiked = commentLikes[commentId] || false
                        return (
                          <div key={commentId} className="py-2">
                            <div className="flex gap-2.5">
                              <div className="flex flex-col items-center flex-shrink-0">
                                <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-primary/10 flex items-center justify-center">
                                  {comment.postedBy?.profilePicture ? (
                                    <img src={comment.postedBy.profilePicture} alt={comment.author || 'User'} className="w-full h-full object-cover" />
                                  ) : (
                                    <span className="text-primary font-semibold text-xs">{(comment.author || '?').charAt(0).toUpperCase()}</span>
                                  )}
                                </div>
                                {comment.replies && comment.replies.length > 0 && (
                                  <div className="w-0.5 flex-1 mt-1 bg-border-light/50 dark:bg-border-dark/50 min-h-[16px]" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0 pb-1">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <span className="font-semibold text-sm text-text_primary-light dark:text-text_primary-dark">
                                    {comment.postedBy?.name || comment.author || 'Unknown'}
                                  </span>
                                  <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">{getTimeAgo(comment.createdAt)}</span>
                                </div>
                                <p className="text-sm text-text_primary-light dark:text-text_primary-dark leading-relaxed">{comment.content}</p>
                                <div className="flex items-center gap-3 mt-1">
                                  <button
                                    type="button"
                                    onClick={() => handleCommentLike(commentId)}
                                    className={`flex items-center gap-1 text-xs font-medium transition-colors ${isLiked ? 'text-red-500' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500'}`}
                                  >
                                    <Heart size={12} className={isLiked ? 'fill-current' : ''} />
                                    {(comment.likeCount || 0) > 0 && <span>{comment.likeCount}</span>}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setReplyingTo(replyingTo === commentId ? null : commentId)}
                                    className="text-xs font-medium text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors"
                                  >
                                    Reply
                                  </button>
                                </div>
                                {/* Reply Input */}
                                {replyingTo === commentId && (
                                  <div className="mt-2 flex gap-2">
                                    <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 bg-primary/10 flex items-center justify-center">
                                      {user?.profilePicture ? (
                                        <img src={user.profilePicture} alt={user.name || 'User'} className="w-full h-full object-cover" />
                                      ) : (
                                        <span className="text-primary font-semibold text-[10px]">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                                      )}
                                    </div>
                                    <div className="flex-1">
                                      <textarea
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder={`Reply to ${comment.author || comment.postedBy?.name}...`}
                                        className="w-full px-2 py-1.5 rounded-lg border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none text-xs"
                                        rows={2}
                                      />
                                      <div className="flex justify-end gap-2 mt-1">
                                        <button type="button" onClick={() => setReplyingTo(null)} className="text-xs text-text_secondary-light dark:text-text_secondary-dark">Cancel</button>
                                        <button
                                          type="button"
                                          onClick={() => handleSubmitReply(commentId)}
                                          disabled={!replyText.trim() || submitting}
                                          className="px-2 py-1 bg-primary text-black text-xs rounded-lg hover:bg-primary/90 disabled:opacity-50 font-medium"
                                        >Reply</button>
                                      </div>
                                    </div>
                                  </div>
                                )}
                                {/* Replies */}
                                {comment.replies && comment.replies.length > 0 && (
                                  <div className="mt-2 space-y-2">
                                    {comment.replies.map((reply: any) => (
                                      <div key={reply._id || reply.id} className="flex gap-2">
                                        <div className="w-6 h-6 rounded-full overflow-hidden flex-shrink-0 bg-primary/10 flex items-center justify-center">
                                          {reply.postedBy?.profilePicture ? (
                                            <img src={reply.postedBy.profilePicture} alt={reply.postedBy?.name || 'User'} className="w-full h-full object-cover" />
                                          ) : (
                                            <span className="text-primary font-semibold text-[10px]">{(reply.postedBy?.name || reply.author || '?').charAt(0).toUpperCase()}</span>
                                          )}
                                        </div>
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2 mb-0.5">
                                            <span className="font-semibold text-xs text-text_primary-light dark:text-text_primary-dark">
                                              {reply.postedBy?.name || reply.author || 'Unknown'}
                                            </span>
                                            <span className="text-[10px] text-text_secondary-light dark:text-text_secondary-dark">{getTimeAgo(reply.createdAt)}</span>
                                          </div>
                                          <p className="text-xs text-text_primary-light dark:text-text_primary-dark leading-relaxed">{reply.content}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                      {comments.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setShowAllComments(!showAllComments)}
                          className="text-xs font-medium text-primary hover:text-primary/80 transition-colors mt-1 ml-10"
                        >
                          {showAllComments ? 'Show less' : `View ${comments.length - 1} more comment${comments.length - 1 > 1 ? 's' : ''}`}
                        </button>
                      )}
                      {comments.length === 0 && (
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark text-center py-4">
                          No comments yet. Be the first to comment!
                        </p>
                      )}
                    </>
                  )
                })()}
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
