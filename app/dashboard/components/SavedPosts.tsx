'use client'

import React, { useState, useEffect } from 'react'
import { ArrowLeft, Bookmark, Loader2 } from 'lucide-react'
import JobCard from './JobCard'
import SocialPost from './SocialPost'
import JobDetailsPage from './JobDetailsPage'
import { useUser } from '../../contexts/UserContext'
import { savedPostsApi } from '../../utils/api'

interface SavedPostsProps {
  onBack: () => void
  onOpenProfilePopup?: (userId: string) => void
}

// 🔄 BACKEND: This component displays user's saved posts
// API Endpoint needed: GET /api/users/[userId]/saved
// Response format: { jobs: JobPost[], posts: SocialPost[] }

export default function SavedPosts({ onBack, onOpenProfilePopup }: SavedPostsProps) {
  const { user } = useUser()
  const [savedJobs, setSavedJobs] = useState<any[]>([])
  const [savedPosts, setSavedPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [activeFilter, setActiveFilter] = useState<'all' | 'jobs' | 'posts'>('all')

  useEffect(() => {
    if (user) {
      loadSavedPosts()
    }
  }, [user])

  const loadSavedPosts = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      
      // Load saved posts using real API
      const response = await savedPostsApi.getSavedPosts(user._id)
      setSavedPosts(response.posts)
      
      // For now, we only have social posts saved
      // In the future, you could add job posts to saved posts as well
      setSavedJobs([])
    } catch (error) {
      console.error('Failed to load saved posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUnsave = async (postId: string, type: 'job' | 'post') => {
    if (!user) return
    
    try {
      if (type === 'post') {
        // Use the toggle API to unsave
        await savedPostsApi.toggleSavedPost(user._id, postId)
        setSavedPosts(prev => prev.filter(post => post.id !== postId))
      } else if (type === 'job') {
        // For jobs, we'd need a similar API endpoint
        setSavedJobs(prev => prev.filter(job => job.id !== postId))
      }
    } catch (error) {
      console.error('Failed to unsave:', error)
    }
  }

  if (selectedJob) {
    return <JobDetailsPage job={selectedJob} onBack={() => setSelectedJob(null)} />
  }

  const filteredJobs = activeFilter === 'posts' ? [] : savedJobs
  const filteredPosts = activeFilter === 'jobs' ? [] : savedPosts
  const totalCount = savedJobs.length + savedPosts.length

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark backdrop-blur-sm bg-opacity-90">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-full transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
                Saved Posts
              </h1>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                {totalCount} saved {totalCount === 1 ? 'item' : 'items'}
              </p>
            </div>
            <Bookmark className="text-blue-600 dark:text-accent-dark" size={24} />
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeFilter === 'all'
                  ? 'bg-primary text-black'
                  : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-background-dark'
              }`}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => setActiveFilter('jobs')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeFilter === 'jobs'
                  ? 'bg-primary text-black'
                  : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-background-dark'
              }`}
            >
              Jobs ({savedJobs.length})
            </button>
            <button
              onClick={() => setActiveFilter('posts')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeFilter === 'posts'
                  ? 'bg-primary text-black'
                  : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-background-dark'
              }`}
            >
              Posts ({savedPosts.length})
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : totalCount === 0 ? (
          <div className="text-center py-20 px-4">
            <Bookmark className="mx-auto mb-4 text-text_secondary-light dark:text-text_secondary-dark" size={64} />
            <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
              No saved posts yet
            </h2>
            <p className="text-text_secondary-light dark:text-text_secondary-dark">
              Save posts and jobs to view them later
            </p>
          </div>
        ) : (
          <div>
            {/* Saved Jobs */}
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onClick={() => setSelectedJob(job)}
              />
            ))}

            {/* Saved Posts */}
            {filteredPosts.map((post) => (
              <SocialPost 
                key={post.id} 
                post={post} 
                onOpenProfilePopup={onOpenProfilePopup}
                onDelete={(postId) => setSavedPosts(prev => prev.filter(p => p.id !== postId))}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
