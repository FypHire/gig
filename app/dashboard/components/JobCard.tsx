'use client'

import React, { useState } from 'react'
import { Map, Clock, Heart, MessageCircle, Bookmark, Share2, Lock } from 'lucide-react'
import { timeAgo } from '../../utils/mockData'
import PostModal from './PostModal'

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
  commentsEnabled?: boolean
}

interface JobCardProps {
  job: Job
  onClick: () => void
  isFirst?: boolean
}

export default function JobCard({ job, onClick, isFirst }: JobCardProps) {
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 50) + 10)
  const [commentCount] = useState(Math.floor(Math.random() * 20) + 3)
  const [showCommentModal, setShowCommentModal] = useState(false)
  const commentsEnabled = job.commentsEnabled !== false // Default to true

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsLiked(!isLiked)
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1)
  }

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsSaved(!isSaved)
  }

  const handleComment = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (commentsEnabled) {
      setShowCommentModal(true)
    }
  }

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation()
    const jobUrl = `${window.location.origin}/jobs/${job.id}`
    navigator.clipboard.writeText(jobUrl)
  }

  // Convert job to post format for modal
  const jobAsPost = {
    id: job.id,
    author: job.company,
    username: job.company.toLowerCase().replace(/\s+/g, ''),
    content: `${job.title}\n\n${job.shortDescription}\n\n📍 ${job.location} · 💼 ${job.type} · 💰 ${job.salary}`,
    postType: 'job' as const,
    createdAt: job.createdAt,
    likes: likeCount,
    comments: commentCount,
  }

  return (
    <>
      <div 
        onClick={onClick} 
        className="bg-surface-light dark:bg-surface-dark border-b border-border-light/50 dark:border-border-dark/50 p-3 md:p-4 hover:bg-background-light/50 dark:hover:bg-background-dark/50 transition-all duration-200 cursor-pointer"
      >
        <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
          <span className="text-base font-bold text-white">{job.company[0]}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
            <span className="font-bold text-sm text-text_primary-light dark:text-text_primary-dark hover:underline">
              {job.company}
            </span>
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
              @{job.company.toLowerCase().replace(/\s+/g, '')}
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
              <span className="text-accent font-semibold">💰 {job.salary}</span>
            </div>

            {/* Skills as hashtags */}
            <div className="flex flex-wrap gap-1 mb-2">
              {job.skillsRequired.slice(0, 4).map((skill: string) => (
                <span key={skill} className="text-xs text-primary hover:underline">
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
            <div className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 rounded-full">
              ✨ {job.matchPercentage}% match
            </div>
          </div>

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
                <Lock size={16} />
              )}
              <span className="text-xs">{commentsEnabled ? commentCount : '—'}</span>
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

      {/* Comment Modal */}
      <PostModal 
        post={showCommentModal ? jobAsPost : null} 
        onClose={() => setShowCommentModal(false)} 
      />
    </>
  )
}
