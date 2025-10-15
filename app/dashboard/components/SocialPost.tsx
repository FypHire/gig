'use client'

import React, { useState } from 'react'
import { Heart, MessageCircle, Share2, Bookmark } from 'lucide-react'
import { timeAgo } from '../../utils/dateUtils'
import PostModal from './PostModal'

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
  }
}

export default function SocialPost({ post }: SocialPostProps) {
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(post.likes)
  const [showModal, setShowModal] = useState(false)
  const commentsEnabled = post.commentsEnabled !== false // Default to true

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsLiked(!isLiked)
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1)
  }

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsSaved(!isSaved)
  }

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation()
    const postUrl = `${window.location.origin}/posts/${post.id}`
    navigator.clipboard.writeText(postUrl)
  }

  const handleComment = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (commentsEnabled) {
      setShowModal(true)
    }
  }

  return (
    <>
      <div className="bg-surface-light dark:bg-surface-dark border-b border-border-light/50 dark:border-border-dark/50 p-3 md:p-4 hover:bg-background-light/50 dark:hover:bg-background-dark/50 transition-all duration-200 cursor-pointer">
        <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center flex-shrink-0">
          <span className="text-base font-bold text-white">{post.author[0]}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span className="font-bold text-sm text-text_primary-light dark:text-text_primary-dark hover:underline">
              {post.author}
            </span>
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
              @{post.username}
            </span>
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
              {timeAgo(post.createdAt)}
            </span>
            {post.postType && post.postType !== 'post' && (
              <>
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">·</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  post.postType === 'job' 
                    ? 'bg-accent/20 text-accent' 
                    : 'bg-gradient-to-r from-primary/20 to-accent/20 text-primary'
                }`}>
                  {post.postType === 'job' ? '💼 Job' : '⚡ Gig'}
                </span>
              </>
            )}
          </div>

          {/* Post Content */}
          <div className="mb-2">
            <p className="text-sm md:text-base text-text_primary-light dark:text-text_primary-dark whitespace-pre-wrap">
              {post.content}
            </p>
          </div>

          {/* Image if exists */}
          {post.image && (
            <div className="mb-2 rounded-xl overflow-hidden border border-border-light/50 dark:border-border-dark/50">
              <img src={post.image} alt="Post" className="w-full h-auto" />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between max-w-md pt-1">
            <button
              onClick={handleComment}
              disabled={!commentsEnabled}
              className={`flex items-center gap-1 transition-colors group p-1.5 rounded-full ${
                commentsEnabled 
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
              <span className="text-xs">{commentsEnabled ? post.comments : '—'}</span>
            </button>

            <button
              onClick={handleLike}
              className={`flex items-center gap-1 transition-colors group p-1.5 rounded-full ${
                isLiked ? 'text-red-500 hover:bg-red-500/10' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 hover:bg-red-500/10'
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
              className="flex items-center gap-1 text-text_secondary-light dark:text-text_secondary-dark hover:text-accent transition-colors group p-1.5 hover:bg-accent/10 rounded-full"
            >
              <Share2 
                size={16} 
                className="group-hover:scale-110 transition-transform"
              />
            </button>

            <button
              onClick={handleSave}
              className={`flex items-center gap-1 transition-colors group p-1.5 rounded-full ${
                isSaved ? 'text-accent hover:bg-accent/10' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-accent hover:bg-accent/10'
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

      {/* Post Modal */}
      <PostModal post={showModal ? post : null} onClose={() => setShowModal(false)} />
    </>
  )
}
