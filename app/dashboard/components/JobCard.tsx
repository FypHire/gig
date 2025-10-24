'use client'

import React, { useState } from 'react'
import { Map, Clock, Heart, MessageCircle, Bookmark, Share2 } from 'lucide-react'
import { timeAgo } from '../../utils/dateUtils'
import { useUser } from '../../contexts/UserContext'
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
}

interface JobCardProps {
  job: Job
  onClick: () => void
  isFirst?: boolean
}

export default function JobCard({ job, onClick, isFirst }: JobCardProps) {
  const { user } = useUser()
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 50) + 10)
  const [commentCount] = useState(Math.floor(Math.random() * 20) + 3)
  const [showComments, setShowComments] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 🔄 BACKEND: Like functionality
  // API Endpoint: POST /api/jobs/[jobId]/like
  // Request body: { userId: string }
  // Response: { likes: string[], likeCount: number }
  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!user) {
      // Show login prompt or redirect
      window.location.href = '/'
      return
    }
    
    try {
      // const response = await fetch(`/api/jobs/${job.id}/like`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ userId: user._id })
      // })
      // const data = await response.json()
      // setIsLiked(data.likes.includes(user._id))
      // setLikeCount(data.likeCount)
      
      setIsLiked(!isLiked)
      setLikeCount(prev => isLiked ? prev - 1 : prev + 1)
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
    
    try {
      // const response = await fetch(`/api/users/${user._id}/saved`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ postId: job.id, postType: 'job' })
      // })
      // const data = await response.json()
      // setIsSaved(data.saved)
      
      setIsSaved(!isSaved)
    } catch (error) {
      console.error('Failed to save job:', error)
    }
  }

  const handleComment = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowComments(!showComments)
    if (!showComments && comments.length === 0) {
      loadComments()
    }
  }

  // 🔄 BACKEND: Load comments for this job
  // API Endpoint: GET /api/jobs/[jobId]/comments
  const loadComments = async () => {
    try {
      // const response = await fetch(`/api/jobs/${job.id}/comments`)
      // const data = await response.json()
      // setComments(data.comments)
      
      // Mock data for now
      setComments([])
    } catch (error) {
      console.error('Failed to load comments:', error)
    }
  }

  // 🔄 BACKEND: Submit new comment
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !user) return

    setSubmitting(true)
    try {
      // Mock implementation
      const mockComment = {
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
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
          <span className="text-base font-bold text-white">
            {job.company ? job.company[0].toUpperCase() : 'J'}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span className="font-bold text-sm text-text_primary-light dark:text-text_primary-dark hover:underline">
              {job.company || 'Company Name'}
            </span>
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
              @{job.company ? job.company.toLowerCase().replace(/\s+/g, '') : 'company'}
            </span>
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
              {job.skillsRequired.slice(0, 4).map((skill: string) => (
                <span key={skill} className="text-xs text-blue-600 dark:text-primary hover:underline">
                  #{skill}
                </span>
              ))}
              {job.skillsRequired.length > 4 && (
                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                  +{job.skillsRequired.length - 4}
                </span>
              )}
            </div>

            {/* Match Badge */}
            <div className="inline-flex items-center gap-1 bg-purple-100 dark:bg-primary/10 text-purple-700 dark:text-primary text-xs font-bold px-2 py-0.5 rounded-full">
              ✨ {job.matchPercentage}% match
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between max-w-md pt-1">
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
              className="flex items-center gap-1 text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-accent-dark transition-colors group p-1.5 hover:bg-blue-100 dark:hover:bg-accent-dark/10 rounded-full"
            >
              <Share2 
                size={16} 
                className="group-hover:scale-110 transition-transform"
              />
            </button>

            <button
              onClick={handleSave}
              className={`flex items-center gap-1 transition-colors group p-1.5 rounded-full ${
                isSaved ? 'text-blue-600 dark:text-accent-dark hover:bg-blue-100 dark:hover:bg-accent-dark/10' : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-blue-600 dark:hover:text-accent-dark hover:bg-blue-100 dark:hover:bg-accent-dark/10'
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
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-accent-dark/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-700 dark:text-accent-dark font-medium text-xs">
                        {comment.author.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="bg-background-light dark:bg-background-dark rounded-lg px-3 py-2">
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
                    </div>
                  </div>
                ))}

                {comments.length === 0 && (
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
        postId={job.id}
        postType="job"
        title={job.title}
      />

    </>
  )
}
