'use client'

import React, { useState, useEffect } from 'react'
import { X, Send, Heart, User, Loader2 } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'

interface Comment {
  id: string
  author: string
  authorEmail: string
  authorId: string
  content: string
  createdAt: string
  likes: string[] // Array of user IDs who liked
  replies: Reply[]
}

interface Reply {
  id: string
  author: string
  authorEmail: string
  authorId: string
  content: string
  createdAt: string
  likes: string[]
}

interface CommentsModalProps {
  isOpen: boolean
  onClose: () => void
  postId: string
  postType: 'job' | 'post'
  commentsEnabled?: boolean
}

// 🔄 BACKEND: This component handles comments and replies
// API Endpoints needed:
// 1. GET /api/posts/[postId]/comments or GET /api/jobs/[jobId]/comments
//    Response: { comments: Comment[] }
// 
// 2. POST /api/posts/[postId]/comments or POST /api/jobs/[jobId]/comments
//    Request: { content: string, authorId: string }
//    Response: { comment: Comment }
// 
// 3. POST /api/posts/[postId]/comments/[commentId]/replies
//    Request: { content: string, authorId: string }
//    Response: { reply: Reply }
// 
// 4. POST /api/posts/[postId]/comments/[commentId]/like
//    Request: { userId: string }
//    Response: { likes: string[] }

export default function CommentsModal({ 
  isOpen, 
  onClose, 
  postId, 
  postType,
  commentsEnabled = true 
}: CommentsModalProps) {
  const { user } = useUser()
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen && commentsEnabled) {
      loadComments()
    }
  }, [isOpen, postId])

  const loadComments = async () => {
    try {
      setLoading(true)
      
      // 🔄 BACKEND: Fetch comments from API
      // const response = await fetch(`/api/${postType}s/${postId}/comments`)
      // const data = await response.json()
      // setComments(data.comments)
      
      // Mock data for now
      setComments([])
    } catch (error) {
      console.error('Failed to load comments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setSubmitting(true)
    try {
      // 🔄 BACKEND: Post comment to API
      // const response = await fetch(`/api/${postType}s/${postId}/comments`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     content: newComment.trim(),
      //     authorId: user._id
      //   })
      // })
      // const data = await response.json()
      // setComments([data.comment, ...comments])
      
      // Mock implementation
      const mockComment: Comment = {
        id: `comment-${Date.now()}`,
        author: user.name,
        authorEmail: user.email,
        authorId: user._id || 'mock-id',
        content: newComment.trim(),
        createdAt: new Date().toISOString(),
        likes: [],
        replies: []
      }
      
      setComments([mockComment, ...comments])
      setNewComment('')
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
      // 🔄 BACKEND: Post reply to API
      // const response = await fetch(`/api/${postType}s/${postId}/comments/${commentId}/replies`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     content: replyText.trim(),
      //     authorId: user._id
      //   })
      // })
      // const data = await response.json()
      
      // Mock implementation
      const mockReply: Reply = {
        id: `reply-${Date.now()}`,
        author: user.name,
        authorEmail: user.email,
        authorId: user._id || 'mock-id',
        content: replyText.trim(),
        createdAt: new Date().toISOString(),
        likes: []
      }
      
      setComments(comments.map(comment => 
        comment.id === commentId 
          ? { ...comment, replies: [...comment.replies, mockReply] }
          : comment
      ))
      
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
      // 🔄 BACKEND: Like/unlike comment
      // const response = await fetch(`/api/${postType}s/${postId}/comments/${commentId}/like`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ userId: user._id })
      // })
      // const data = await response.json()
      
      // Mock implementation
      setComments(comments.map(comment => {
        if (comment.id === commentId) {
          const hasLiked = comment.likes.includes(user._id || '')
          return {
            ...comment,
            likes: hasLiked 
              ? comment.likes.filter(id => id !== user._id)
              : [...comment.likes, user._id || '']
          }
        }
        return comment
      }))
    } catch (error) {
      console.error('Failed to like comment:', error)
    }
  }

  const handleLikeReply = async (commentId: string, replyId: string) => {
    if (!user) return

    try {
      // 🔄 BACKEND: Like/unlike reply
      // const response = await fetch(`/api/${postType}s/${postId}/comments/${commentId}/replies/${replyId}/like`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ userId: user._id })
      // })
      
      // Mock implementation
      setComments(comments.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            replies: comment.replies.map(reply => {
              if (reply.id === replyId) {
                const hasLiked = reply.likes.includes(user._id || '')
                return {
                  ...reply,
                  likes: hasLiked
                    ? reply.likes.filter(id => id !== user._id)
                    : [...reply.likes, user._id || '']
                }
              }
              return reply
            })
          }
        }
        return comment
      }))
    } catch (error) {
      console.error('Failed to like reply:', error)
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
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-primary/20 dark:to-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="text-white dark:text-primary" size={20} />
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
                  <div key={comment.id} className="space-y-3">
                    {/* Main Comment */}
                    <div className="flex gap-3">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-accent-dark/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-blue-700 dark:text-accent-dark font-medium text-sm">
                          {comment.author.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="bg-background-light dark:bg-background-dark rounded-2xl px-4 py-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm text-text_primary-light dark:text-text_primary-dark">
                              {comment.author}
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
                            onClick={() => handleLikeComment(comment.id)}
                            className={`flex items-center gap-1 text-xs font-medium transition-colors ${
                              comment.likes.includes(user?._id || '')
                                ? 'text-red-500'
                                : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500'
                            }`}
                          >
                            <Heart 
                              size={14} 
                              className={comment.likes.includes(user?._id || '') ? 'fill-current' : ''}
                            />
                            {comment.likes.length > 0 && comment.likes.length}
                          </button>
                          <button
                            onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                            className="text-xs font-medium text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-accent-dark transition-colors"
                          >
                            Reply
                          </button>
                        </div>

                        {/* Reply Input */}
                        {replyingTo === comment.id && (
                          <div className="mt-3 flex gap-2">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                              <User className="text-blue-700 dark:text-primary" size={14} />
                            </div>
                            <div className="flex-1">
                              <textarea
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={`Reply to ${comment.author}...`}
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
                                  onClick={() => handleSubmitReply(comment.id)}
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
                        {comment.replies.length > 0 && (
                          <div className="mt-3 space-y-3 ml-4 pl-4 border-l-2 border-border-light dark:border-border-dark">
                            {comment.replies.map((reply) => (
                              <div key={reply.id} className="flex gap-2">
                                <div className="w-8 h-8 bg-blue-100 dark:bg-accent-dark/10 rounded-full flex items-center justify-center flex-shrink-0">
                                  <span className="text-blue-700 dark:text-accent-dark font-medium text-xs">
                                    {reply.author.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div className="flex-1">
                                  <div className="bg-background-light dark:bg-background-dark rounded-xl px-3 py-2">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="font-semibold text-xs text-text_primary-light dark:text-text_primary-dark">
                                        {reply.author}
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
                                      onClick={() => handleLikeReply(comment.id, reply.id)}
                                      className={`flex items-center gap-1 text-[10px] font-medium transition-colors ${
                                        reply.likes.includes(user?._id || '')
                                          ? 'text-red-500'
                                          : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500'
                                      }`}
                                    >
                                      <Heart 
                                        size={12} 
                                        className={reply.likes.includes(user?._id || '') ? 'fill-current' : ''}
                                      />
                                      {reply.likes.length > 0 && reply.likes.length}
                                    </button>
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
