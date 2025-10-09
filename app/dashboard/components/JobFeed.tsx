'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, X, Loader2, Home, Star, Globe, Briefcase, RefreshCw, Filter } from 'lucide-react'
import JobCard from './JobCard'
import CreatePost from './CreatePost'
import SocialPost from './SocialPost'
import { mockJobs, timeAgo } from '../../utils/mockData'
import { useToast } from '../../components/ToastProvider'
import { useUser } from '../../contexts/UserContext'

interface JobFeedProps {
  setActiveTab: (tab: string) => void
  onJobClick: (job: any) => void
}

export default function JobFeed({ setActiveTab, onJobClick }: JobFeedProps) {
  const { isProfessional, professionalDetails } = useUser()
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()
  const [socialPosts, setSocialPosts] = useState<any[]>([
    {
      id: 'post-1',
      author: 'Sarah Chen',
      username: 'sarahchen',
      content: 'Just landed my dream job at a startup! 🚀 The interview process was intense but totally worth it. Big thanks to everyone who supported me along the way! #NewJob #CareerGrowth',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      likes: 124,
      comments: 18,
    },
    {
      id: 'post-2',
      author: 'Alex Rivera',
      username: 'alexrivera',
      content: 'Hot take: Remote work is the future and companies that don\'t adapt will lose top talent. What do you all think? 💭',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      likes: 89,
      comments: 34,
    },
  ])

  const handleCreatePost = (content: string, postType: 'post' | 'job' | 'gig' = 'post', commentsEnabled: boolean = true) => {
    const newPost = {
      id: `post-${Date.now()}`,
      author: 'You',
      username: 'you',
      content,
      postType,
      commentsEnabled,
      createdAt: new Date(),
      likes: 0,
      comments: 0,
    }
    setSocialPosts([newPost, ...socialPosts])
    const messages = {
      post: 'Post created! 🎉',
      job: 'Job posted! 💼',
      gig: 'Gig posted! ⚡',
    }
    toast?.(messages[postType], 'success')
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd/Ctrl + K to focus search
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
      // Escape to clear search when focused
      if (event.key === 'Escape' && isSearchFocused) {
        searchInputRef.current?.blur()
        if (searchQuery) {
          setSearchQuery('')
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isSearchFocused, searchQuery])

  const filteredJobs = mockJobs.filter(job => {
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      const matchesSearch = 
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.shortDescription.toLowerCase().includes(query) ||
        job.skillsRequired.some(skill => skill.toLowerCase().includes(query)) ||
        job.hashtags.some(tag => tag.toLowerCase().includes(query)) ||
        job.type.toLowerCase().includes(query)
      
      if (!matchesSearch) return false
    }

    // Apply category filter
    if (filter === 'all') return true
    if (filter === 'high-match') return job.matchPercentage >= 80
    if (filter === 'remote') return job.location.toLowerCase().includes('remote')
    return true
  })

  const clearSearch = () => setSearchQuery('')
  const handleRefresh = () => toast?.('Refreshing feed...', 'info')

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 md:p-3 bg-primary/10 rounded-xl">
              <Briefcase size={24} className="md:hidden text-primary" />
              <Briefcase size={28} className="hidden md:block text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">Job Feed</h1>
                {isProfessional && professionalDetails && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-accent/10 text-accent text-xs font-medium rounded-full">
                    <Briefcase size={12} />
                    <span>Pro</span>
                  </div>
                )}
              </div>
              <p className="text-sm md:text-base text-text_secondary-light dark:text-text_secondary-dark">
                {isProfessional 
                  ? "Discover opportunities and connect with talent" 
                  : "Discover your next career opportunity"
                }
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <div className="text-xs md:text-sm text-text_secondary-light dark:text-text_secondary-dark bg-surface-light dark:bg-surface-dark px-2 md:px-3 py-1 md:py-2 rounded-lg border border-border-light/50 dark:border-border-dark/50">
              {filteredJobs.length} opportunities
            </div>
            <button onClick={handleRefresh} className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200 border border-border-light/50 dark:border-border-dark/50">
              <RefreshCw size={16} className="md:hidden text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors" />
              <RefreshCw size={18} className="hidden md:block text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors" />
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 p-4 md:p-6 mb-6">

        {/* Search Bar */}
        <div className="relative mb-6">
          <div className={`relative flex items-center transition-all duration-200 border rounded-xl 
              ${isSearchFocused 
                ? 'ring-2 ring-primary/40 border-primary' 
                : 'border-border-light/50 dark:border-border-dark/50'
              } bg-background-light dark:bg-background-dark`}
          >
            <div className="flex items-center pl-4 pr-2">
              <Search size={18} className="text-text_secondary-light dark:text-text_secondary-dark" />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search jobs, companies, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 100)}
              className="flex-1 py-4 pr-2 bg-transparent text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark focus:outline-none"
            />
            {!isSearchFocused && !searchQuery && (
              <div className="hidden sm:flex items-center mr-3">
                <kbd className="px-2 py-1 text-xs text-text_secondary-light dark:text-text_secondary-dark bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded">
                  ⌘K
                </kbd>
              </div>
            )}
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="mr-3 p-1 rounded-full text-text_secondary-light dark:text-text_secondary-dark hover:text-danger transition-colors duration-200"
              >
                <X size={16} />
              </button>
            )}
          </div>
          
          {/* Search Suggestions */}
          {isSearchFocused && !searchQuery && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl shadow-xl p-3 z-20">
              <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">Quick filters:</div>
              <div className="flex flex-wrap gap-2">
                {['React', 'Remote', 'Senior', 'Full-time'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setSearchQuery(suggestion)}
                    className="px-2.5 py-1 text-xs font-medium bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark hover:text-primary hover:bg-primary/5 rounded-full transition-colors duration-200"
                  >
                    <Search size={12} className="inline mr-1 -mt-0.5" />{suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
            <span className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">Filters:</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 flex-1">
            {[
              { key: 'all', label: 'All', icon: Home },
              { key: 'high-match', label: 'Top Match', icon: Star },
              { key: 'remote', label: 'Remote', icon: Globe }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium flex-shrink-0 transition-all duration-200 ${
                  filter === key 
                    ? 'bg-primary text-black shadow-md shadow-primary/20' 
                    : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-surface-dark hover:text-primary border border-border-light/50 dark:border-border-dark/50'
                }`}
              >
                <Icon size={14} className="md:hidden" />
                <Icon size={16} className="hidden md:block" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
          <div className="flex-shrink-0">
            <button
              onClick={() => setActiveTab('post-job')}
              className="flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium bg-accent text-black hover:bg-accent/90 transition-colors shadow-md shadow-accent/20 w-full sm:w-auto"
            >
              <Briefcase size={14} className="md:hidden" />
              <Briefcase size={16} className="hidden md:block" />
              <span className="hidden sm:inline">
                {isProfessional ? 'Post a Job' : 'Switch to Professional'}
              </span>
              <span className="sm:hidden">
                {isProfessional ? 'Post Job' : 'Go Pro'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Feed Container */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
        {/* Create Post */}
        <CreatePost onPost={handleCreatePost} />

        {/* Mixed Feed - Social Posts + Job Posts */}
        {filteredJobs.length > 0 ? (
          <>
            {/* Interleave social posts with job posts */}
            {filteredJobs.map((job, index) => (
              <React.Fragment key={job.id}>
                <JobCard
                  job={job}
                  onClick={() => onJobClick(job)}
                  isFirst={job.id === filteredJobs[0].id}
                />
                {/* Insert social post every 3 job posts */}
                {(index + 1) % 3 === 0 && socialPosts[Math.floor(index / 3)] && (
                  <SocialPost post={socialPosts[Math.floor(index / 3)]} />
                )}
              </React.Fragment>
            ))}
            {/* Remaining social posts */}
            {socialPosts.slice(Math.ceil(filteredJobs.length / 3)).map((post) => (
              <SocialPost key={post.id} post={post} />
            ))}
          </>
        ) : (
          <>
            {/* Show social posts even when no jobs match */}
            {socialPosts.map((post) => (
              <SocialPost key={post.id} post={post} />
            ))}
            <div className="p-12 text-center border-t border-border-light/50 dark:border-border-dark/50">
              <div className="text-6xl mb-4 text-accent">🔍</div>
              <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                No Jobs Found
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4 max-w-md mx-auto">
                {searchQuery 
                  ? `We couldn't find any jobs matching "${searchQuery}". Try adjusting your search terms or filters.`
                  : "No jobs match your current filters. Try adjusting your criteria."
                }
              </p>
              <button
                onClick={clearSearch}
                className="btn-secondary text-sm"
              >
                Clear search
              </button>
            </div>
          </>
        )}
      </div>

      <div className="p-4 text-center">
        <button className="text-sm text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors duration-200">
          Load more opportunities
        </button>
      </div>

    </div>
  )
}
