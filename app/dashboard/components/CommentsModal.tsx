'use client'

import React, { useState, useEffect } from 'react'
import { X, Send, Heart, User, Loader2 } from 'lucide-react'
import { useUserStore as useUser } from '../../stores/userStore'
import { postsApi } from '../../utils/api'

interface CommentsModalProps {
  isOpen: boolean
  onClose: () => void
  postId: string
  postType: 'job' | 'post'
  commentsEnabled?: boolean
}

export default function CommentsModal({
  isOpen,
  onClose,
  postId,
  postType,
  commentsEnabled = true
}: CommentsModalProps) {
  const { user } = useUser()
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [commentLikes, setCommentLikes] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (isOpen && commentsEnabled) {
      loadComments()
    }
  }, [isOpen, postId])

  const loadComments = async () => {
    try {
      setLoading(true)

      const response = await postsApi.getPostComments(postId, { limit: 50 })
      const loadedComments = response.comments || []
      setComments(loadedComments)

      // Load replies for comments that have them
      const commentsWithReplies = loadedComments.filter((c: any) => c.replyCount > 0)
      if (commentsWithReplies.length > 0) {
        const replyPromises = commentsWithReplies.map((c: any) =>
          postsApi.getCommentReplies(postId, c._id.toString(), { limit: 50 })
            .then(res => ({ commentId: c._id.toString(), replies: res.replies || [] }))
            .catch(() => ({ commentId: c._id.toString(), replies: [] }))
        )
        const allReplies = await Promise.all(replyPromises)
        setComments(prev => prev.map(comment => {
          const replyData = allReplies.find(r => r.commentId === comment._id.toString())
          return replyData ? { ...comment, replies: replyData.replies } : comment
        }))
      }

      // Load like status for each comment
      if (user && loadedComments.length > 0) {
        const likeStatusPromises = loadedComments.map(async (comment: any) => {
          try {
            const likeResponse = await postsApi.getCommentLikeStatus(postId, comment._id, user._id)
            return { commentId: comment._id, isLiked: likeResponse.isLiked }
          } catch {
            return { commentId: comment._id, isLiked: false }
          }
        })
        const likeStatuses = await Promise.all(likeStatusPromises)
        const likesMap: Record<string, boolean> = {}
        likeStatuses.forEach(({ commentId, isLiked }) => {
          likesMap[commentId] = isLiked
        })
        setCommentLikes(likesMap)
      }
    } catch (error) {
      console.error('Failed to load comments:', error)
      setComments([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setSubmitting(true)
    try {
      const response = await postsApi.addComment(postId, user._id, newComment.trim())

      if (response.data) {
        setComments([response.data, ...comments])
        setNewComment('')
      }
    } catch (error) {
      console.error('Failed to post comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmitReply = async (commentId: string) => {
    if (!replyText.trim() || !user) return

    setSubmitting(true)
    try {
      const response = await postsApi.addReply(postId, commentId, user._id, replyText.trim())

      if (response.data) {
        // Use functional updater to avoid stale closure
        setComments(prev => prev.map(comment =>
          comment._id.toString() === commentId
            ? { ...comment, replies: [...(comment.replies || []), response.data] }
            : comment
        ))
      }

      setReplyText('')
      setReplyingTo(null)
    } catch (error) {
      console.error('Failed to post reply:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleLikeComment = async (commentId: string) => {
    if (!user) return

    try {
      const response = await postsApi.toggleCommentLike(postId, commentId, user._id)

      setCommentLikes(prev => ({ ...prev, [commentId]: response.isLiked }))
      // Update like count in comments
      setComments(prev => prev.map(comment => {
        if (comment._id === commentId) {
          return { ...comment, likeCount: response.likeCount }
        }
        // Check replies too
        if (comment.replies) {
          return {
            ...comment,
            replies: comment.replies.map((reply: any) =>
              (reply._id === commentId)
                ? { ...reply, likeCount: response.likeCount }
                : reply
            )
          }
        }
        return comment
      }))
    } catch (error) {
      console.error('Failed to like comment:', error)
    }
  }

  const getTimeAgo = (dateString: string) => {
    const now = new Date()
    const posted = new Date(dateString)
    const diffInSeconds = Math.floor((now.getTime() - posted.getTime()) / 1000)

    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    return `${Math.floor(diffInSeconds / 86400)}d ago`
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-light dark:bg-surface-dark rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-2xl sm:max-h-[80vh] max-h-[90vh] flex flex-col border-t sm:border border-border-light dark:border-border-dark">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-light dark:border-border-dark">
          <h2 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark">
            Comments {comments.length > 0 && `(${comments.length})`}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {!commentsEnabled ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Comments are disabled for this post
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Comment Input */}
            <form onSubmit={handleSubmitComment} className="p-4 border-b border-border-light dark:border-border-dark">
              <div className="flex gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-primary/20 dark:to-primary/10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {user?.profilePicture ? (
                    <img src={user.profilePicture} alt={user.name || 'User'} className="w-full h-full object-cover" />
                  ) : (
                    <User className="text-white dark:text-primary" size={20} />
                  )}
                </div>
                <div className="flex-1">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                    rows={2}
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      type="submit"
                      disabled={!newComment.trim() || submitting}
                      className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2"
                    >
                      {submitting ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Send size={16} />
                      )}
                      Post
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="animate-spin text-primary" size={32} />
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-text_secondary-light dark:text-text_secondary-dark">
                    No comments yet. Be the first to comment!
                  </p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment._id} className="space-y-3">
                    {/* Main Comment */}
                    <div className="flex gap-3">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-accent-dark/10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {comment.postedBy?.profilePicture ? (
                          <img
                            src={comment.postedBy.profilePicture}
                            alt={comment.postedBy?.name || 'User'}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-blue-700 dark:text-accent-dark font-medium text-sm">
                            {(comment.postedBy?.name || '?').charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="bg-background-light dark:bg-background-dark rounded-2xl px-4 py-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm text-text_primary-light dark:text-text_primary-dark">
                              {comment.postedBy?.name || 'Unknown'}
                            </span>
                            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                              {getTimeAgo(comment.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-text_primary-light dark:text-text_primary-dark">
                            {comment.content}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 mt-2 px-2">
                          <button
                            onClick={() => handleLikeComment(comment._id)}
                            className={`flex items-center gap-1 text-xs font-medium transition-colors ${commentLikes[comment._id]
                              ? 'text-red-500'
                              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500'
                              }`}
                          >
                            <Heart
                              size={14}
                              className={commentLikes[comment._id] ? 'fill-current' : ''}
                            />
                            {(comment.likeCount || 0) > 0 && comment.likeCount}
                          </button>
                          <button
                            onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                            className="text-xs font-medium text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-accent-dark transition-colors"
                          >
                            Reply
                          </button>
                        </div>

                        {/* Reply Input */}
                        {replyingTo === comment._id && (
                          <div className="mt-3 flex gap-2">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                              {user?.profilePicture ? (
                                <img src={user.profilePicture} alt={user.name || 'User'} className="w-full h-full object-cover" />
                              ) : (
                                <User className="text-blue-700 dark:text-primary" size={14} />
                              )}
                            </div>
                            <div className="flex-1">
                              <textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={`Reply to ${comment.postedBy?.name || 'user'}...`}
                                className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none text-sm"
                                rows={2}
                              />
                              <div className="flex justify-end gap-2 mt-2">
                                <button
                                  onClick={() => setReplyingTo(null)}
                                  className="px-3 py-1 text-sm text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleSubmitReply(comment._id)}
                                  disabled={!replyText.trim() || submitting}
                                  className="px-3 py-1 bg-primary text-black text-sm rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Replies */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="mt-3 space-y-3 ml-4 pl-4 border-l-2 border-border-light dark:border-border-dark">
                            {comment.replies.map((reply: any) => (
                              <div key={reply._id || reply.id} className="flex gap-2">
                                <div className="w-8 h-8 bg-blue-100 dark:bg-accent-dark/10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                                  {reply.postedBy?.profilePicture ? (
                                    <img
                                      src={reply.postedBy.profilePicture}
                                      alt={reply.postedBy?.name || 'User'}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <span className="text-blue-700 dark:text-accent-dark font-medium text-xs">
                                      {(reply.postedBy?.name || '?').charAt(0).toUpperCase()}
                                    </span>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="bg-background-light dark:bg-background-dark rounded-xl px-3 py-2">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-semibold text-xs text-text_primary-light dark:text-text_primary-dark">
                                        {reply.postedBy?.name || 'Unknown'}
                                      </span>
                                      <span className="text-[10px] text-text_secondary-light dark:text-text_secondary-dark">
                                        {getTimeAgo(reply.createdAt)}
                                      </span>
                                    </div>
                                    <p className="text-xs text-text_primary-light dark:text-text_primary-dark">
                                      {reply.content}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-3 mt-1 px-2">
                                    <button
                                      onClick={() => handleLikeComment(reply._id || reply.id)}
                                      className={`flex items-center gap-1 text-[10px] font-medium transition-colors ${commentLikes[reply._id || reply.id]
                                        ? 'text-red-500'
                                        : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500'
                                        }`}
                                    >
                                      <Heart
                                        size={12}
                                        className={commentLikes[reply._id || reply.id] ? 'fill-current' : ''}
                                      />
                                      {(reply.likeCount || 0) > 0 && reply.likeCount}
                                    </button>
                                    {/* No Reply button on replies — enforces single-level nesting */}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
