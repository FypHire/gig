'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Heart, MessageCircle, Share2, Bookmark, Loader2, Calendar, MapPin, DollarSign, Briefcase } from 'lucide-react'
import { useUserStore as useUser } from '@/app/stores/userStore'
import { timeAgo } from '@/app/utils/dateUtils'
import ShareModal from '@/app/dashboard/components/ShareModal'

export default function PostDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useUser()
  const [post, setPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [commentCount, setCommentCount] = useState(0)
  const [comments, setComments] = useState<any[]>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [showShare, setShowShare] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchPost()
      fetchComments()
    }
  }, [params.id])

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/posts/${params.id}`)
      const data = await response.json()
      
      if (data.success) {
        setPost(data.data)
        setLikeCount(data.data.likeCount || 0)
        setCommentCount(data.data.commentCount || 0)
        
        // Check if user has liked the post
        if (user) {
          const likeResponse = await fetch(`/api/posts/${params.id}/like?userId=${user._id}`)
          const likeData = await likeResponse.json()
          if (likeData.success) {
            setIsLiked(likeData.isLiked)
            setLikeCount(likeData.likeCount)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching post:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchComments = async () => {
    setLoadingComments(true)
    try {
      const response = await fetch(`/api/posts/${params.id}/comments`)
      const data = await response.json()
      
      if (data.success) {
        setComments(data.comments || [])
        setCommentCount(data.totalCount || data.comments?.length || 0)
      } else {
        setComments([])
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
      setComments([])
    } finally {
      setLoadingComments(false)
    }
  }

  const handleLike = async () => {
    if (!user) return

    const newLikedState = !isLiked
    setIsLiked(newLikedState)
    setLikeCount(prev => newLikedState ? prev + 1 : prev - 1)

    try {
      await fetch(`/api/posts/${params.id}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id })
      })
    } catch (error) {
      setIsLiked(!newLikedState)
      setLikeCount(prev => newLikedState ? prev - 1 : prev + 1)
    }
  }

  const handleComment = async () => {
    if (!newComment.trim() || !user) return

    setSubmittingComment(true)
    try {
      const response = await fetch(`/api/posts/${params.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user._id,
          content: newComment
        })
      })

      const data = await response.json()
      if (data.success && data.data) {
        setComments([data.data, ...comments])
        setCommentCount(prev => prev + 1)
        setNewComment('')
      }
    } catch (error) {
      console.error('Error posting comment:', error)
    } finally {
      setSubmittingComment(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">Post not found</p>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors"
        >
          Go Back
        </button>
      </div>
    )
  }

  const isJobPost = post.postType === 'job' || post.postType === 'gig'

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="max-w-2xl mx-auto">
        {/* Header with Back Button */}
        <div className="sticky top-0 z-10 bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark backdrop-blur-sm bg-opacity-90">
          <div className="flex items-center gap-4 p-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-full transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
              Post
            </h1>
          </div>
        </div>

        {/* Post Content */}
        <div className="bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark">
          <div className="p-6">
            {/* Author Info */}
            <div className="flex items-start gap-3 mb-4">
              <img
                src={post.postedBy?.profilePicture || post.postedByOrganization?.logo || '/default-avatar.png'}
                alt={post.postedBy?.name || post.postedByOrganization?.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                    {post.postedBy?.name || post.postedByOrganization?.name}
                  </h3>
                  {post.postType && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      post.postType === 'job' ? 'bg-primary/20 text-primary' :
                      post.postType === 'gig' ? 'bg-accent/20 text-accent' :
                      'bg-blue-500/20 text-blue-500'
                    }`}>
                      {post.postType}
                    </span>
                  )}
                </div>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                  {post.postedBy?.email || post.postedByOrganization?.email}
                </p>
              </div>
            </div>

            {/* Job Title (if job post) */}
            {isJobPost && post.title && (
              <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
                {post.title}
              </h2>
            )}

            {/* Content */}
            <div className="text-text_primary-light dark:text-text_primary-dark text-lg mb-4 whitespace-pre-wrap">
              {post.content}
            </div>

            {/* Job Details */}
            {isJobPost && (
              <div className="space-y-2 mb-4 p-4 bg-background-light dark:bg-background-dark rounded-lg">
                {post.company && (
                  <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                    <Briefcase size={16} />
                    <span>{post.company}</span>
                  </div>
                )}
                {post.location && (
                  <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                    <MapPin size={16} />
                    <span>{post.location}</span>
                  </div>
                )}
                {post.salary && (
                  <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                    <DollarSign size={16} />
                    <span>{post.salary}</span>
                  </div>
                )}
                {post.type && (
                  <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                    <Briefcase size={16} />
                    <span>{post.type}</span>
                  </div>
                )}
              </div>
            )}

            {/* Images */}
            {post.images && post.images.length > 0 && (
              <div className="mb-4 grid grid-cols-2 gap-2">
                {post.images.map((img: string, idx: number) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Post image ${idx + 1}`}
                    className="w-full rounded-lg object-cover"
                  />
                ))}
              </div>
            )}

            {/* Timestamp */}
            <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark text-sm mb-4">
              <Calendar size={16} />
              <span>{new Date(post.createdAt).toLocaleString()}</span>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6 py-3 border-y border-border-light dark:border-border-dark">
              <span className="text-text_secondary-light dark:text-text_secondary-dark">
                <span className="font-semibold text-text_primary-light dark:text-text_primary-dark">{likeCount}</span> Likes
              </span>
              <span className="text-text_secondary-light dark:text-text_secondary-dark">
                <span className="font-semibold text-text_primary-light dark:text-text_primary-dark">{commentCount}</span> Comments
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-around py-3">
              <button
                onClick={handleLike}
                className="flex items-center gap-2 px-4 py-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors group"
              >
                <Heart
                  size={20}
                  className={`transition-colors ${
                    isLiked ? 'fill-red-500 text-red-500' : 'group-hover:text-red-500'
                  }`}
                />
                <span className={isLiked ? 'text-red-500' : ''}>Like</span>
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors group"
              >
                <MessageCircle size={20} className="group-hover:text-primary" />
                <span>Comment</span>
              </button>
              <button
                onClick={() => setShowShare(true)}
                className="flex items-center gap-2 px-4 py-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors group"
              >
                <Share2 size={20} className="group-hover:text-primary" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* Comment Input */}
        {post.commentsEnabled !== false && (
          <div className="bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark p-4">
            <div className="flex gap-3">
              <img
                src={user?.profilePicture || '/default-avatar.png'}
                alt={user?.name || 'User'}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="flex-1">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Post your reply..."
                  className="w-full p-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={3}
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleComment}
                    disabled={!newComment.trim() || submittingComment}
                    className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {submittingComment && <Loader2 className="animate-spin" size={16} />}
                    Reply
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Comments */}
        <div className="bg-surface-light dark:bg-surface-dark">
          {loadingComments ? (
            <div className="p-8 flex justify-center">
              <Loader2 className="animate-spin text-primary" size={32} />
            </div>
          ) : !comments || comments.length === 0 ? (
            <div className="p-8 text-center text-text_secondary-light dark:text-text_secondary-dark">
              No comments yet. Be the first to comment!
            </div>
          ) : (
            <div className="divide-y divide-border-light dark:divide-border-dark">
              {comments.map((comment) => (
                <div key={comment._id} className="p-4 hover:bg-background-light dark:hover:bg-background-dark transition-colors">
                  <div className="flex gap-3">
                    <img
                      src={comment.postedBy?.profilePicture || '/default-avatar.png'}
                      alt={comment.postedBy?.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                          {comment.postedBy?.name}
                        </span>
                        <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          {timeAgo(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-text_primary-light dark:text-text_primary-dark">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Share Modal */}
      {showShare && (
        <ShareModal
          postId={post._id}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  )
}
