'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import useSWR, { mutate } from 'swr'
import { Heart, MessageCircle, Share2, Bookmark, Edit3, Trash2 } from 'lucide-react'
import { timeAgo } from '../../utils/dateUtils'
import { useUserStore as useUser } from '../../stores/userStore'
import { usePostsStore } from '../../stores/postsStore'
import { postsApi, savedPostsApi } from '../../utils/api'
import { useToast } from '../../components/ToastProvider'
import { getSocket, disconnectSocket, PostLikeEvent, PostCommentEvent, CommentLikeEvent } from '../../utils/socket'
import ShareModal from './ShareModal'
import DeletePostModal from './DeletePostModal'

// SWR fetcher for saved status
const savedStatusFetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Failed to fetch')
  return response.json()
}

// Utility function to linkify URLs in text
const linkifyText = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g
  const parts = text.split(urlRegex)

  return parts.map((part, index) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      )
    }
    return part
  })
}

interface SocialPostProps {
  post: {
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
    images?: string[] // Array of images for posts with multiple images
    profilePicture?: string
    authorId?: string
    postedByOrganization?: any // Organization data if post is from organization
    // Job-specific fields
    title?: string
    company?: string
    location?: string
    salary?: string
    type?: string
    description?: string
  }
  onUserClick?: (userId: string) => void
  onViewUser?: (userId: string) => void
  onOpenProfilePopup?: (userId: string) => void
  onOpenOrgProfile?: (orgId: string) => void
  onDelete?: (postId: string) => void
  onPostClick?: (postId: string) => void
}

export default function SocialPost({ post, onUserClick, onViewUser, onOpenProfilePopup, onOpenOrgProfile, onDelete, onPostClick }: SocialPostProps) {
  const router = useRouter()
  const { user } = useUser()
  const toast = useToast()
  const { isSaved: isPostSaved, getLikeStatus, toggleSavedPost, toggleLike, isLoadingLikes, cacheInitialized } = usePostsStore()
  const [isLiked, setIsLiked] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [likeCount, setLikeCount] = useState(0) // Always start with 0, will be updated from API
  const [commentCount, setCommentCount] = useState(0) // Always start with 0, will be updated from API
  const [showComments, setShowComments] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [commentLikes, setCommentLikes] = useState<Record<string, boolean>>({}) // Track which comments user has liked
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(post.content)
  const [saving, setSaving] = useState(false)
  const [showAllComments, setShowAllComments] = useState(false)
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentText, setEditingCommentText] = useState('')
  const commentsEnabled = post.commentsEnabled !== false // Default to true
  const socketRef = useRef<any>(null)

  // Get saved status from Zustand store cache
  const isSaved = isPostSaved(post.id)

  // Load like status from store cache only (no fallback API calls!)
  useEffect(() => {
    const cachedStatus = getLikeStatus(post.id)
    if (cachedStatus) {
      setIsLiked(cachedStatus.isLiked)
      setLikeCount(cachedStatus.likeCount)
    }
    // Parent components handle loading cache - no fallback needed
  }, [post.id, getLikeStatus])

  // Load comment count from post prop (should be from API response)
  useEffect(() => {
    // Only use post.comments if it's a number (from new API structure)
    // Otherwise default to 0
    if (typeof post.comments === 'number') {
      setCommentCount(post.comments)
    } else {
      setCommentCount(0)
    }
  }, [post.comments])

  // Set up real-time socket listeners
  useEffect(() => {
    if (!user) return

    const socket = getSocket(user._id)
    if (!socket) return

    socketRef.current = socket

    // Listen for post like updates
    const handlePostLike = (data: PostLikeEvent) => {
      if (data.postId === post.id) {
        setLikeCount(data.likeCount)
        // Only update isLiked if it's not our own action (optimistic update already handled)
      }
    }

    // Listen for post comment updates
    const handlePostComment = (data: PostCommentEvent) => {
      if (data.postId === post.id) {
        setCommentCount(data.commentCount)
        // Add new comment to list if comments are visible
        if (showComments && data.comment) {
          setComments(prev => [data.comment, ...prev])
        }
      }
    }

    // Listen for comment like updates
    const handleCommentLike = (data: CommentLikeEvent) => {
      if (data.postId === post.id) {
        setComments(prev => prev.map(comment =>
          comment._id === data.commentId
            ? { ...comment, likeCount: data.likeCount }
            : comment
        ))
      }
    }

    socket.on('post_like_updated', handlePostLike)
    socket.on('post_comment_added', handlePostComment)
    socket.on('comment_like_updated', handleCommentLike)

    return () => {
      socket.off('post_like_updated', handlePostLike)
      socket.off('post_comment_added', handlePostComment)
      socket.off('comment_like_updated', handleCommentLike)
    }
  }, [post.id, user, showComments])

  // Like functionality using Zustand store
  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) {
      router.push('/')
      return
    }

    try {
      const newStatus = await toggleLike(post.id, user._id)
      setIsLiked(newStatus.isLiked)
      setLikeCount(newStatus.likeCount)
    } catch (error) {
      console.error('Failed to like post:', error)
    }
  }

  // Save functionality using Zustand store
  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) return

    try {
      await toggleSavedPost(user._id, post.id)
    } catch (error) {
      console.error('Failed to save post:', error)
    }
  }

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowShare(true)
  }

  const handleComment = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (commentsEnabled) {
      setShowComments(!showComments)
      if (!showComments && comments.length === 0) {
        loadComments()
      }
    }
  }

  // Load replies for a specific comment
  const loadReplies = async (commentId: string) => {
    try {
      const response = await postsApi.getCommentReplies(post.id, commentId, { limit: 50 })
      if (response.replies && response.replies.length > 0) {
        setComments(prev => prev.map(comment =>
          comment._id === commentId
            ? { ...comment, replies: response.replies }
            : comment
        ))
      }
    } catch (error) {
      console.error('Failed to load replies for comment:', commentId, error)
    }
  }

  // Load comments for this post using real API
  const loadComments = async () => {
    try {
      const response = await postsApi.getPostComments(post.id, { limit: 20 })
      const loadedComments = response.comments || []
      setComments(loadedComments)

      // Update comment count from API response
      if (response.totalCount !== undefined) {
        setCommentCount(response.totalCount)
      }

      // Load replies for comments that have them
      const commentsWithReplies = loadedComments.filter((c: any) => c.replyCount > 0)
      if (commentsWithReplies.length > 0) {
        const replyPromises = commentsWithReplies.map((c: any) =>
          postsApi.getCommentReplies(post.id, c._id.toString(), { limit: 50 })
            .then(res => ({ commentId: c._id.toString(), replies: res.replies || [] }))
            .catch(() => ({ commentId: c._id.toString(), replies: [] }))
        )
        const allReplies = await Promise.all(replyPromises)
        setComments(prev => prev.map(comment => {
          const replyData = allReplies.find(r => r.commentId === comment._id.toString())
          return replyData ? { ...comment, replies: replyData.replies } : comment
        }))
      }

      // Load like status for each comment if user is logged in
      if (user && loadedComments.length > 0) {
        const likeStatusPromises = loadedComments.map(async (comment: any) => {
          try {
            const likeResponse = await postsApi.getCommentLikeStatus(post.id, comment._id, user._id)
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
      // Fallback to empty array if API fails
      setComments([])
    }
  }

  // Submit new comment using real API
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setSubmitting(true)
    try {
      const response = await postsApi.addComment(post.id, user._id, newComment.trim())
      // Real-time update will handle adding the comment and updating count
      // But we can optimistically update for better UX
      if (response.data) {
        setComments([response.data, ...comments])
        setCommentCount(prev => prev + 1)
      }
      setNewComment('')
    } catch (error) {
      console.error('Failed to submit comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Edit comment using real API
  const handleEditComment = async (commentId: string, newContent: string) => {
    if (!user) return

    try {
      const response = await postsApi.updateComment(post.id, commentId, user._id, newContent)
      setComments(comments.map(comment =>
        comment._id === commentId
          ? { ...comment, content: newContent }
          : comment
      ))
    } catch (error) {
      console.error('Failed to edit comment:', error)
    }
  }

  // Delete comment using real API
  const handleDeleteComment = async (commentId: string) => {
    if (!user) return

    try {
      await postsApi.deleteComment(post.id, commentId, user._id)
      setComments(comments.filter(comment => comment._id !== commentId))
      setCommentCount(prev => Math.max(0, prev - 1)) // Decrement comment count
    } catch (error) {
      console.error('Failed to delete comment:', error)
    }
  }

  // Submit reply to comment using real API
  const handleSubmitReply = async (commentId: string) => {
    if (!replyText.trim() || !user) return

    setSubmitting(true)
    try {
      const response = await postsApi.addReply(post.id, commentId, user._id, replyText.trim())

      if (response.data) {
        // Use functional updater to avoid stale closure
        setComments(prev => prev.map(comment =>
          comment._id.toString() === commentId
            ? { ...comment, replies: [...(comment.replies || []), response.data] }
            : comment
        ))
        setCommentCount(prev => prev + 1)
      } else {
        console.warn('Reply API returned no data:', response)
      }

      setReplyText('')
      setReplyingTo(null)
    } catch (error) {
      console.error('Failed to post reply:', error)
      toast?.('Failed to post reply. Please try again.', 'danger')
    } finally {
      setSubmitting(false)
    }
  }

  // Like comment using real API
  const handleLikeComment = async (commentId: string) => {
    if (!user) return

    // Optimistic update
    const currentLiked = commentLikes[commentId] || false
    setCommentLikes(prev => ({ ...prev, [commentId]: !currentLiked }))
    setComments(prev => prev.map(comment =>
      comment._id === commentId
        ? { ...comment, likeCount: (comment.likeCount || 0) + (currentLiked ? -1 : 1) }
        : comment
    ))

    try {
      const response = await postsApi.toggleCommentLike(post.id, commentId, user._id)
      // Update with actual response
      setCommentLikes(prev => ({ ...prev, [commentId]: response.isLiked }))
      setComments(prev => prev.map(comment =>
        comment._id === commentId
          ? { ...comment, likeCount: response.likeCount }
          : comment
      ))
      // Real-time update will also handle this, but optimistic update provides instant feedback
    } catch (error) {
      console.error('Failed to like comment:', error)
      // Revert on error
      setCommentLikes(prev => ({ ...prev, [commentId]: currentLiked }))
      setComments(prev => prev.map(comment =>
        comment._id === commentId
          ? { ...comment, likeCount: (comment.likeCount || 0) + (currentLiked ? 1 : -1) }
          : comment
      ))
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

  // Edit post functionality
  const handleEditPost = async () => {
    if (!user || !editContent.trim()) return

    setSaving(true)
    try {
      const response = await fetch(`/api/posts?postId=${post.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user._id,
          content: editContent
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update post')
      }

      const data = await response.json()

      // Update local state
      post.content = editContent
      setIsEditing(false)

      // Show success message
      alert('Post updated successfully!')
    } catch (error) {
      console.error('Failed to update post:', error)
      alert('Failed to update post. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => {
    setEditContent(post.content)
    setIsEditing(false)
  }

  // Delete post functionality
  const handleDeletePost = async () => {
    if (!user) return

    setDeleting(true)
    try {
      await postsApi.deletePost(post.id, user._id)

      // Call the onDelete callback if provided
      if (onDelete) {
        onDelete(post.id)
      }

      // Close the modal
      setShowDeleteModal(false)
    } catch (error) {
      console.error('Failed to delete post:', error)
      alert('Failed to delete post. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  // Check if current user is the post author
  const isPostAuthor = user && (post.authorId === user._id || post.username === user.email?.split('@')[0])

  const handlePostClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on interactive elements
    const target = e.target as HTMLElement

    // Check if clicking directly on an image or video (not their container)
    if (target.tagName === 'IMG' || target.tagName === 'VIDEO') {
      return
    }

    // Check if clicking on buttons, links, or inputs
    if (
      target.closest('button') ||
      target.closest('a') ||
      target.closest('input') ||
      target.closest('textarea')
    ) {
      return
    }

    // Allow navigation for everything else (text, empty areas, etc.)
    if (onPostClick) {
      onPostClick(post.id)
    }
  }

  return (
    <>
      <div
        onClick={handlePostClick}
        className="bg-surface-light dark:bg-surface-dark border-b border-border-light/50 dark:border-border-dark/50 p-3 md:p-4 hover:bg-background-light/50 dark:hover:bg-background-dark/50 transition-all duration-200 cursor-pointer"
      >
        {/* Main Post Content */}
        <div className="flex gap-3">
          {/* Avatar */}
          <button
            onClick={() => {
              if (post.postedByOrganization) {
                const slug = post.postedByOrganization.slug || post.postedByOrganization.organizationId
                if (slug) router.push(`/org/${slug}`)
              } else {
                const userId = post.authorId || ''
                if (onOpenProfilePopup) onOpenProfilePopup(userId)
                else if (onViewUser) onViewUser(userId)
                else if (onUserClick) onUserClick(userId)
              }
            }}
            className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center flex-shrink-0 hover:scale-105 transition-transform duration-200 cursor-pointer overflow-hidden"
          >
            {post.postedByOrganization ? (
              post.postedByOrganization.profilePicture ? (
                <img
                  src={post.postedByOrganization.profilePicture}
                  alt={post.postedByOrganization.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-base font-bold text-white">
                  {post.postedByOrganization.name ? post.postedByOrganization.name[0].toUpperCase() : '?'}
                </span>
              )
            ) : post.profilePicture ? (
              <img
                src={post.profilePicture}
                alt={post.author}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-base font-bold text-white">
                {post.author ? post.author[0].toUpperCase() : '?'}
              </span>
            )}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center justify-between gap-1.5 mb-1 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => {
                    if (post.postedByOrganization) {
                      const slug = post.postedByOrganization.slug || post.postedByOrganization.organizationId
                      if (slug) router.push(`/org/${slug}`)
                    } else {
                      const userId = post.authorId || ''
                      if (onViewUser) onViewUser(userId)
                      else if (onUserClick) onUserClick(userId)
                      else if (onOpenProfilePopup) onOpenProfilePopup(userId)
                      else router.push(`/profile/${post.username || userId}`)
                    }
                  }}
                  className="font-bold text-sm text-text_primary-light dark:text-text_primary-dark hover:underline hover:text-primary transition-colors cursor-pointer"
                >
                  {post.postedByOrganization?.name || post.author || 'Unknown User'}
                </button>
                <button
                  onClick={() => {
                    if (post.postedByOrganization) {
                      const slug = post.postedByOrganization.slug || post.postedByOrganization.organizationId
                      if (slug) router.push(`/org/${slug}`)
                    } else {
                      const userId = post.authorId || ''
                      if (onViewUser) onViewUser(userId)
                      else if (onUserClick) onUserClick(userId)
                      else if (onOpenProfilePopup) onOpenProfilePopup(userId)
                      else router.push(`/profile/${post.username || userId}`)
                    }
                  }}
                  className="text-xs text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors cursor-pointer"
                >
                  @{post.postedByOrganization?.orgId || post.postedByOrganization?.name?.toLowerCase().replace(/\s/g, '') || post.username || 'unknown'}
                </button>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                  {timeAgo(post.createdAt)}
                </span>
                {post.postType && post.postType !== 'post' && (
                  <>
                    <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${post.postType === 'job'
                      ? 'bg-blue-100 dark:bg-accent-dark/20 text-blue-700 dark:text-accent-dark'
                      : 'bg-purple-100 dark:bg-primary/20 text-purple-700 dark:text-primary'
                      }`}>
                      {post.postType === 'job' ? '💼 Job' : '⚡ Gig'}
                    </span>
                  </>
                )}
              </div>

              {/* Edit and Delete buttons for post author */}
              {isPostAuthor && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setIsEditing(true)}
                    disabled={isEditing || deleting}
                    className="text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-blue-500 transition-colors p-1.5 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Edit post"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    disabled={deleting || isEditing}
                    className="text-text_secondary-light dark:text-text_secondary-dark hover:text-red-600 dark:hover:text-red-500 transition-colors p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Delete post"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* Post Content */}
            <div className="mb-2">
              {isEditing ? (
                <div className="space-y-2">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full p-3 border border-border-light dark:border-border-dark rounded-lg bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    rows={4}
                    placeholder="Edit your post..."
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleEditPost}
                      disabled={saving || !editContent.trim()}
                      className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                    >
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={cancelEdit}
                      disabled={saving}
                      className="px-4 py-2 bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark rounded-lg hover:bg-background-light dark:hover:bg-background-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm md:text-base text-text_primary-light dark:text-text_primary-dark whitespace-pre-wrap">
                  {linkifyText(post.content)}
                </p>
              )}
            </div>

            {/* Job Post Details */}
            {post.postType === 'job' && (post.title || post.company) && (
              <div className="mb-3 p-4 bg-gradient-to-r from-blue-50 to-blue-50/50 dark:from-accent-dark/10 dark:to-accent-dark/5 rounded-xl border border-blue-200 dark:border-accent-dark/20">
                <div className="space-y-2">
                  {post.title && (
                    <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark">
                      {post.title}
                    </h3>
                  )}
                  {post.company && (
                    <p className="text-sm font-semibold text-blue-700 dark:text-accent-dark">
                      {post.company}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-4 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                    {post.location && (
                      <span className="flex items-center gap-1">
                        📍 {post.location}
                      </span>
                    )}
                    {post.type && (
                      <span className="flex items-center gap-1">
                        💼 {post.type}
                      </span>
                    )}
                    {post.salary && (
                      <span className="flex items-center gap-1">
                        💰 {post.salary}
                      </span>
                    )}
                  </div>
                  {post.description && (
                    <p className="text-sm text-text_primary-light dark:text-text_primary-dark mt-2 line-clamp-2">
                      {post.description}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Media (Images/Videos) */}
            {(post.image || (post.images && post.images.length > 0)) && (
              <div className="mb-2 rounded-xl overflow-hidden border border-border-light/50 dark:border-border-dark/50 max-w-[500px]">
                {(() => {
                  const mediaItems = post.images || (post.image ? [post.image] : [])
                  const mediaCount = mediaItems.length

                  if (mediaCount === 1) {
                    const media = mediaItems[0]
                    const isVideo = media.startsWith('data:video') || media.match(/\.(mp4|webm|ogg)$/i)

                    return isVideo ? (
                      <video
                        controls
                        className="w-full max-h-[320px] object-contain bg-black rounded-lg"
                        preload="metadata"
                      >
                        <source src={media} />
                        Your browser does not support the video tag.
                      </video>
                    ) : (
                      <img
                        src={media}
                        alt="Post"
                        className="w-full max-h-[400px] object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedImage(media)
                        }}
                      />
                    )
                  } else if (mediaCount === 2) {
                    return (
                      <div className="grid grid-cols-2 gap-0.5">
                        {mediaItems.map((media: string, idx: number) => {
                          const isVideo = media.startsWith('data:video') || media.match(/\.(mp4|webm|ogg)$/i)
                          return isVideo ? (
                            <video
                              key={idx}
                              controls
                              className="w-full h-[200px] object-cover bg-black"
                              preload="metadata"
                            >
                              <source src={media} />
                            </video>
                          ) : (
                            <img
                              key={idx}
                              src={media}
                              alt={`Post ${idx + 1}`}
                              className="w-full h-[200px] object-cover cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedImage(media)
                              }}
                            />
                          )
                        })}
                      </div>
                    )
                  } else if (mediaCount === 3) {
                    return (
                      <div className="grid grid-cols-2 gap-0.5">
                        {mediaItems.map((media: string, idx: number) => {
                          const isVideo = media.startsWith('data:video') || media.match(/\.(mp4|webm|ogg)$/i)
                          return isVideo ? (
                            <video
                              key={idx}
                              controls
                              className={`w-full object-cover bg-black ${idx === 0 ? 'row-span-2 h-[400px]' : 'h-[198px]'}`}
                              preload="metadata"
                            >
                              <source src={media} />
                            </video>
                          ) : (
                            <img
                              key={idx}
                              src={media}
                              alt={`Post ${idx + 1}`}
                              className={`w-full object-cover cursor-pointer hover:opacity-90 transition-opacity ${idx === 0 ? 'row-span-2 h-[400px]' : 'h-[198px]'}`}
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedImage(media)
                              }}
                            />
                          )
                        })}
                      </div>
                    )
                  } else if (mediaCount >= 4) {
                    return (
                      <div className="grid grid-cols-2 gap-0.5">
                        {mediaItems.slice(0, 4).map((media: string, idx: number) => {
                          const isVideo = media.startsWith('data:video') || media.match(/\.(mp4|webm|ogg)$/i)
                          return isVideo ? (
                            <video
                              key={idx}
                              controls
                              className="w-full h-[180px] object-cover bg-black"
                              preload="metadata"
                            >
                              <source src={media} />
                            </video>
                          ) : (
                            <img
                              key={idx}
                              src={media}
                              alt={`Post ${idx + 1}`}
                              className="w-full h-[180px] object-cover cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedImage(media)
                              }}
                            />
                          )
                        })}
                      </div>
                    )
                  }
                })()}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1">
                <button
                  onClick={handleComment}
                  disabled={!commentsEnabled}
                  className={`flex items-center gap-1 transition-colors group p-1.5 rounded-full ${commentsEnabled
                    ? 'text-text_secondary-light dark:text-text_secondary-dark hover:text-primary hover:bg-primary/10'
                    : 'text-text_secondary-light/50 dark:text-text_secondary-dark/50 cursor-not-allowed'
                    }`}
                  title={commentsEnabled ? 'View comments' : 'Comments disabled'}
                >
                  {commentsEnabled ? (
                    <MessageCircle size={16} className="group-hover:scale-110 transition-transform" />
                  ) : (
                    <MessageCircle size={16} />
                  )}
                  <span className="text-xs">{commentsEnabled ? commentCount : '—'}</span>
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

              {/* Apply Button for Job Posts */}
              {post.postType === 'job' && (
                <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-accent-dark dark:to-accent-dark/90 text-white dark:text-black rounded-lg hover:from-blue-700 hover:to-blue-800 dark:hover:from-accent-dark/90 dark:hover:to-accent-dark transition-all duration-200 font-semibold text-sm shadow-md hover:shadow-lg hover:scale-105">
                  Apply Now
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Inline Comments Section */}
        {showComments && (
          <div className="mt-4 border-t border-border-light dark:border-border-dark pt-4">
            {/* Comment Input */}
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
                      {submitting ? (
                        <div className="w-3 h-3 border border-black/20 border-t-black rounded-full animate-spin" />
                      ) : (
                        'Post'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* Comments List - Threads-like flat style */}
            <div className="space-y-0">
              {(() => {
                const displayed = showAllComments ? comments : comments.slice(0, 1)
                return (
                  <>
                    {displayed.map((comment, commentIdx) => (
                      <div key={comment._id} className="py-2">
                        {/* Main Comment Row */}
                        <div className="flex gap-2.5">
                          {/* Avatar */}
                          <div className="flex flex-col items-center flex-shrink-0">
                            <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-primary/10 flex items-center justify-center">
                              {comment.postedBy?.profilePicture ? (
                                <img src={comment.postedBy.profilePicture} alt={comment.author || 'User'} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-primary font-semibold text-xs">{(comment.author || '?').charAt(0).toUpperCase()}</span>
                              )}
                            </div>
                            {/* Vertical connector for replies */}
                            {comment.replies && comment.replies.length > 0 && (
                              <div className="w-0.5 flex-1 mt-1 bg-border-light/50 dark:bg-border-dark/50 min-h-[16px]" />
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0 pb-1">
                            <div className="flex items-center gap-2 mb-0.5">
                              <button
                                onClick={() => comment.postedBy?._id && onOpenProfilePopup?.(comment.postedBy._id)}
                                className="font-semibold text-sm text-text_primary-light dark:text-text_primary-dark hover:underline"
                              >
                                {comment.postedBy?.name || comment.author || 'Unknown'}
                              </button>
                              <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">{getTimeAgo(comment.createdAt)}</span>
                              {/* Edit/Delete for comment author */}
                              {user && comment.postedBy?._id === user._id && (
                                <div className="ml-auto flex items-center gap-2">
                                  <button
                                    onClick={() => { setEditingCommentId(comment._id); setEditingCommentText(comment.content) }}
                                    className="text-xs text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors"
                                  >
                                    <Edit3 size={12} />
                                  </button>
                                  <button
                                    onClick={() => { if (confirm('Delete this comment?')) handleDeleteComment(comment._id) }}
                                    className="text-xs text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 transition-colors"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Inline edit */}
                            {editingCommentId === comment._id ? (
                              <div className="mt-1">
                                <textarea
                                  value={editingCommentText}
                                  onChange={(e) => setEditingCommentText(e.target.value)}
                                  className="w-full px-2 py-1.5 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                                  rows={2}
                                  autoFocus
                                />
                                <div className="flex gap-2 mt-1">
                                  <button
                                    onClick={() => { handleEditComment(comment._id, editingCommentText); setEditingCommentId(null) }}
                                    className="text-xs font-semibold text-primary"
                                  >Save</button>
                                  <button
                                    onClick={() => setEditingCommentId(null)}
                                    className="text-xs text-text_secondary-light dark:text-text_secondary-dark"
                                  >Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-text_primary-light dark:text-text_primary-dark leading-relaxed">{comment.content}</p>
                            )}

                            {/* Like + Reply actions */}
                            <div className="flex items-center gap-3 mt-1">
                              <button
                                onClick={() => handleLikeComment(comment._id)}
                                className={`flex items-center gap-1 text-xs font-medium transition-colors ${commentLikes[comment._id] ? 'text-red-500' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500'
                                  }`}
                              >
                                <Heart size={12} className={commentLikes[comment._id] ? 'fill-current' : ''} />
                                {(comment.likeCount || 0) > 0 && <span>{comment.likeCount}</span>}
                              </button>
                              <button
                                onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                                className="text-xs font-medium text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors"
                              >
                                Reply
                              </button>
                            </div>

                            {/* Reply Input */}
                            {replyingTo === comment._id && (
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
                                    placeholder={`Reply to ${comment.author}...`}
                                    className="w-full px-2 py-1.5 rounded-lg border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark placeholder-text_secondary-light dark:placeholder-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none text-xs"
                                    rows={2}
                                  />
                                  <div className="flex justify-end gap-2 mt-1">
                                    <button type="button" onClick={() => setReplyingTo(null)} className="text-xs text-text_secondary-light dark:text-text_secondary-dark">Cancel</button>
                                    <button
                                      type="button"
                                      onClick={() => handleSubmitReply(comment._id)}
                                      disabled={!replyText.trim() || submitting}
                                      className="px-2 py-1 bg-primary text-black text-xs rounded-lg hover:bg-primary/90 disabled:opacity-50 font-medium"
                                    >Reply</button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Replies — flat, indented under parent */}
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
                                        <button
                                          onClick={() => reply.postedBy?._id && onOpenProfilePopup?.(reply.postedBy._id)}
                                          className="font-semibold text-xs text-text_primary-light dark:text-text_primary-dark hover:underline"
                                        >
                                          {reply.postedBy?.name || reply.author}
                                        </button>
                                        <span className="text-[10px] text-text_secondary-light dark:text-text_secondary-dark">{getTimeAgo(reply.createdAt)}</span>
                                      </div>
                                      <p className="text-xs text-text_primary-light dark:text-text_primary-dark leading-relaxed">{reply.content}</p>
                                      <button
                                        onClick={() => handleLikeComment(reply._id || reply.id)}
                                        className={`flex items-center gap-1 text-[10px] font-medium mt-1 transition-colors ${commentLikes[reply._id || reply.id] ? 'text-red-500' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500'
                                          }`}
                                      >
                                        <Heart size={10} className={commentLikes[reply._id || reply.id] ? 'fill-current' : ''} />
                                        {(reply.likeCount || 0) > 0 && reply.likeCount}
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Expand / collapse */}
                    {comments.length > 1 && (
                      <button
                        onClick={() => setShowAllComments(!showAllComments)}
                        className="text-xs font-semibold text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors mt-1"
                      >
                        {showAllComments ? 'Hide comments' : `View all ${comments.length} comments`}
                      </button>
                    )}

                    {comments.length === 0 && (
                      <p className="text-center text-sm text-text_secondary-light dark:text-text_secondary-dark py-3">
                        No comments yet. Be the first!
                      </p>
                    )}
                  </>
                )
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Share Modal */}
      <ShareModal
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        postId={post.id}
        postType="post"
        title={post.content.substring(0, 100)}
      />

      {/* Delete Post Modal */}
      <DeletePostModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeletePost}
        isDeleting={deleting}
      />

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 text-2xl font-bold"
          >
            ×
          </button>
          <img
            src={selectedImage}
            alt="Full size"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}
