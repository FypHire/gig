'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, X, Loader2, Home, Star, Globe, Briefcase, RefreshCw, Filter, User, Users, MessageCircle, Sparkles, Calendar, Building2 } from 'lucide-react'
import JobCard from './JobCard'
import CreatePost from './CreatePost'
import SocialPost from './SocialPost'
import { timeAgo } from '../../utils/dateUtils'
import { useToast } from '../../components/ToastProvider'
import { useUser } from '../../contexts/UserContext'
import { jobApi, postsApi, userApi, ApiError } from '../../utils/api'
import FollowButton from './FollowButton'
import { analyzeSearchQuery, filterJobsBySemanticParams, rankJobsByRelevance, filterSocialPostsBySemanticParams, rankSocialPostsByRelevance, SemanticSearchParams } from '../../utils/semanticSearch'

interface JobFeedProps {
  setActiveTab: (tab: string) => void
  onJobClick: (job: any) => void
  onOpenProfilePopup?: (userId: string) => void
  onPostClick?: (postId: string) => void
}

export default function JobFeed({ setActiveTab, onJobClick, onOpenProfilePopup, onPostClick }: JobFeedProps) {
  const { user, isProfessional, professionalDetails } = useUser()
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()
  const [jobs, setJobs] = useState<any[]>([])
  const [socialPosts, setSocialPosts] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [organizations, setOrganizations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [jobsLoading, setJobsLoading] = useState(false)
  const [usersLoading, setUsersLoading] = useState(false)
  const [semanticSearchParams, setSemanticSearchParams] = useState<SemanticSearchParams | null>(null)
  const [isSemanticSearch, setIsSemanticSearch] = useState(false)
  const [semanticLoading, setSemanticLoading] = useState(false)
  const [jobsLimit, setJobsLimit] = useState(20)
  const [postsLimit, setPostsLimit] = useState(10)
  
  // Advanced filters
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [postTypeFilters, setPostTypeFilters] = useState({
    jobs: true,
    gigs: true,
    posts: true
  })
  const [timeFilter, setTimeFilter] = useState('all') // 'all', '1h', '24h', '7d', '30d'



  // Load jobs and posts on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)

        // Load jobs
        const jobsResponse = await jobApi.getJobs({ isActive: true, limit: jobsLimit })
        setJobs(jobsResponse.jobs)

        // Load social posts
        const postsResponse = await postsApi.getPosts({ type: 'social', limit: postsLimit })
        // Transform posts to match SocialPost interface
        const transformedPosts = postsResponse.posts.map((post: any) => ({
          id: post._id,
          author: post.postedByOrganization?.name || post.postedBy?.name || 'Unknown User',
          username: post.postedBy?.email?.split('@')[0] || 'unknown',
          authorId: post.postedBy?._id || post.postedBy,
          content: post.content,
          postType: post.postType,
          commentsEnabled: post.commentsEnabled,
          createdAt: new Date(post.createdAt),
          likes: post.likes?.length || 0,
          comments: 0, // Don't show dummy counts, actual count loaded in detail view
          image: post.images?.[0],
          // Use organization profile picture if post is from organization, otherwise use user profile picture
          profilePicture: post.postedByOrganization?.profilePicture || post.postedBy?.profilePicture,
          postedByOrganization: post.postedByOrganization,
          hashtags: post.hashtags || [],
          // Job-specific fields
          title: post.title,
          company: post.company,
          location: post.location,
          salary: post.salary,
          type: post.type,
          description: post.description
        }))
        setSocialPosts(transformedPosts)

      } catch (error) {
        console.error('Error loading data:', error)
        toast?.('Failed to load data', 'error')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Handle post deletion
  const handlePostDelete = (postId: string) => {
    setSocialPosts(prevPosts => prevPosts.filter(post => post.id !== postId))
  }

  // Refresh posts periodically to get real-time updates
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const postsResponse = await postsApi.getPosts({ type: 'social', limit: 10 })
        const transformedPosts = postsResponse.posts.map((post: any) => ({
          id: post._id,
          author: post.postedByOrganization?.name || post.postedBy?.name || 'Unknown User',
          username: post.postedBy?.email?.split('@')[0] || 'unknown',
          authorId: post.postedBy?._id || post.postedBy,
          content: post.content,
          postType: post.postType,
          commentsEnabled: post.commentsEnabled,
          createdAt: new Date(post.createdAt),
          likes: post.likes?.length || 0,
          comments: 0, // Don't show dummy counts, actual count loaded in detail view
          image: post.images?.[0],
          // Use organization profile picture if post is from organization, otherwise use user profile picture
          profilePicture: post.postedByOrganization?.profilePicture || post.postedBy?.profilePicture,
          postedByOrganization: post.postedByOrganization,
          hashtags: post.hashtags || [],
          // Job-specific fields
          title: post.title,
          company: post.company,
          location: post.location,
          salary: post.salary,
          type: post.type,
          description: post.description
        }))
        setSocialPosts(transformedPosts)
      } catch (error) {
        console.error('Error refreshing posts:', error)
      }
    }, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)
  }, [])

  // Listen for job posted events to refresh the feed
  useEffect(() => {
    const handleJobPosted = () => {
      handleRefresh()
    }

    window.addEventListener('jobPosted', handleJobPosted)
    return () => window.removeEventListener('jobPosted', handleJobPosted)
  }, [])

  const handleCreatePost = async (
    content: string,
    postType: 'post' | 'job' | 'gig' = 'post',
    commentsEnabled: boolean = true,
    images?: string[],
    location?: string,
    scheduledDate?: string
  ) => {
    if (!user) {
      toast?.('Please log in to create posts', 'error')
      return
    }

    try {
      const newPost = await postsApi.createPost({
        postedBy: user._id,
        content,
        postType,
        commentsEnabled,
        type: 'social',
        images,
        location,
        scheduledDate
      })

      // Transform the new post to match SocialPost interface
      const transformedNewPost = {
        id: newPost.post._id,
        author: newPost.post.postedBy?.name || 'Unknown User',
        username: newPost.post.postedBy?.email?.split('@')[0] || 'unknown',
        content: newPost.post.content,
        postType: newPost.post.postType,
        commentsEnabled: newPost.post.commentsEnabled,
        createdAt: new Date(newPost.post.createdAt),
        likes: newPost.post.likes?.length || 0,
        comments: newPost.post.comments?.length || 0,
        image: newPost.post.images?.[0],
        // Job-specific fields
        title: newPost.post.title,
        company: newPost.post.company,
        location: newPost.post.location,
        salary: newPost.post.salary,
        type: newPost.post.type,
        description: newPost.post.description
      }
      setSocialPosts([transformedNewPost, ...socialPosts])
      const messages = {
        post: 'Post created! 🎉',
        job: 'Job posted! 💼',
        gig: 'Gig posted! ⚡',
      }
      toast?.(messages[postType], 'success')
    } catch (error) {
      console.error('Error creating post:', error)
      toast?.('Failed to create post', 'error')
    }
  }

  // Search users and organizations with debounce
  useEffect(() => {
    if (searchQuery.trim()) {
      const timeoutId = setTimeout(() => {
        searchUsers()
      }, 300)
      return () => clearTimeout(timeoutId)
    } else {
      setUsers([])
      setOrganizations([])
    }
  }, [searchQuery])

  const searchUsers = async () => {
    try {
      setUsersLoading(true)
      const [usersResponse, orgsResponse] = await Promise.all([
        userApi.getUsers({
          search: searchQuery,
          limit: 20
        }),
        fetch(`/api/organizations?search=${encodeURIComponent(searchQuery)}&limit=10`)
          .then(res => res.json())
          .then(data => data.organizations || [])
          .catch(() => [])
      ])
      setUsers(usersResponse.users)
      setOrganizations(orgsResponse)
    } catch (error) {
      console.error('Error searching users:', error)
      setUsers([])
      setOrganizations([])
    } finally {
      setUsersLoading(false)
    }
  }

  // Semantic search handler - Now uses Vector Search API
  const handleSemanticSearch = async () => {
    if (!searchQuery.trim()) {
      setIsSemanticSearch(false)
      setSemanticSearchParams(null)
      return
    }

    try {
      setSemanticLoading(true)
      toast?.('🤖 AI Search: Searching with semantic understanding...', 'info')

      // Call the new vector search API
      const response = await fetch('/api/search/vector', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery,
          collections: ['jobPosts', 'socialPosts'],
          searchType: 'hybrid',
          limit: 50,
          minScore: 0.5
        })
      })

      const data = await response.json()

      if (data.success) {
        // Update jobs with search results
        if (data.results.jobPosts && Array.isArray(data.results.jobPosts)) {
          setJobs(data.results.jobPosts)
        }

        // Update social posts with search results
        if (data.results.socialPosts && Array.isArray(data.results.socialPosts)) {
          // Transform to match the expected format
          const transformedPosts = data.results.socialPosts.map((post: any) => ({
            id: post._id,
            author: post.postedByOrganization?.name || post.postedBy?.name || 'Unknown User',
            username: post.postedBy?.email?.split('@')[0] || 'unknown',
            authorId: post.postedBy?._id || post.postedBy,
            content: post.content,
            postType: post.postType,
            commentsEnabled: post.commentsEnabled,
            createdAt: new Date(post.createdAt),
            likes: post.likes?.length || 0,
            comments: 0,
            image: post.images?.[0],
            profilePicture: post.postedByOrganization?.profilePicture || post.postedBy?.profilePicture,
            postedByOrganization: post.postedByOrganization,
            hashtags: post.hashtags || [],
            searchScore: post.searchScore
          }))
          setSocialPosts(transformedPosts)
        }

        setIsSemanticSearch(true)
        const totalResults = (data.results.jobPosts?.length || 0) + (data.results.socialPosts?.length || 0)
        toast?.(`✨ Found ${totalResults} results using AI search`, 'success')
      } else {
        throw new Error(data.error || 'Search failed')
      }
    } catch (error) {
      console.error('Semantic search error:', error)
      toast?.('AI search failed, showing regular results', 'error')
      setIsSemanticSearch(false)
    } finally {
      setSemanticLoading(false)
    }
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

  // Helper function to check time filter
  const matchesTimeFilter = (createdAt: Date | string) => {
    if (timeFilter === 'all') return true
    
    const postDate = new Date(createdAt)
    const now = new Date()
    const diffMs = now.getTime() - postDate.getTime()
    const diffHours = diffMs / (1000 * 60 * 60)
    const diffDays = diffHours / 24
    
    switch (timeFilter) {
      case '1h':
        return diffHours <= 1
      case '24h':
        return diffHours <= 24
      case '7d':
        return diffDays <= 7
      case '30d':
        return diffDays <= 30
      default:
        return true
    }
  }

  // Use semantic search if enabled, otherwise use regular filtering
  let filteredJobs = jobs
  let filteredSocialPosts = socialPosts

  if (isSemanticSearch && semanticSearchParams) {
    // Apply semantic search filtering and ranking for both jobs and social posts
    filteredJobs = filterJobsBySemanticParams(jobs, semanticSearchParams)
    filteredJobs = rankJobsByRelevance(filteredJobs, semanticSearchParams)

    filteredSocialPosts = filterSocialPostsBySemanticParams(socialPosts, semanticSearchParams)
    filteredSocialPosts = rankSocialPostsByRelevance(filteredSocialPosts, semanticSearchParams)
  } else {
    // Regular filtering
    filteredJobs = jobs.filter(job => {
      // Apply search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const matchesSearch =
          job.title.toLowerCase().includes(query) ||
          (job.company && job.company.toLowerCase().includes(query)) ||
          (job.location && job.location.toLowerCase().includes(query)) ||
          job.shortDescription.toLowerCase().includes(query) ||
          (job.skillsRequired && job.skillsRequired.some((skill: string) => skill.toLowerCase().includes(query))) ||
          (job.tags && job.tags.some((tag: string) => tag.toLowerCase().includes(query))) ||
          job.jobType.toLowerCase().includes(query)

        if (!matchesSearch) return false
      }

      // Apply category filter
      if (filter === 'all') return true
      if (filter === 'high-match') return job.matchPercentage >= 80
      if (filter === 'remote') return job.location && job.location.toLowerCase().includes('remote')
      return true
    })
  }
  
  // Apply post type filters
  filteredJobs = filteredJobs.filter(job => {
    const jobType = job.jobType?.toLowerCase()
    if (jobType === 'gig' || jobType === 'freelance') {
      return postTypeFilters.gigs
    }
    return postTypeFilters.jobs
  })
  
  filteredSocialPosts = filteredSocialPosts.filter(post => {
    const postType = post.postType?.toLowerCase()
    if (postType === 'gig') return postTypeFilters.gigs
    if (postType === 'job') return postTypeFilters.jobs
    return postTypeFilters.posts
  })
  
  // Apply time filters
  filteredJobs = filteredJobs.filter(job => matchesTimeFilter(job.createdAt))
  filteredSocialPosts = filteredSocialPosts.filter(post => matchesTimeFilter(post.createdAt))

  const clearSearch = async () => {
    setSearchQuery('')
    setUsers([])
    
    // If AI search was active, reload original data
    if (isSemanticSearch) {
      setIsSemanticSearch(false)
      setSemanticSearchParams(null)
      
      try {
        // Reload original jobs and posts
        const [jobsResponse, postsResponse] = await Promise.all([
          jobApi.getJobs({ isActive: true, limit: jobsLimit }),
          postsApi.getPosts({ type: 'social', limit: postsLimit })
        ])
        
        setJobs(jobsResponse.jobs)
        
        const transformedPosts = postsResponse.posts.map((post: any) => ({
          id: post._id,
          author: post.postedByOrganization?.name || post.postedBy?.name || 'Unknown User',
          username: post.postedBy?.email?.split('@')[0] || 'unknown',
          authorId: post.postedBy?._id || post.postedBy,
          content: post.content,
          postType: post.postType,
          commentsEnabled: post.commentsEnabled,
          createdAt: new Date(post.createdAt),
          likes: post.likes?.length || 0,
          comments: 0,
          image: post.images?.[0],
          profilePicture: post.postedByOrganization?.profilePicture || post.postedBy?.profilePicture,
          postedByOrganization: post.postedByOrganization,
          hashtags: post.hashtags || []
        }))
        setSocialPosts(transformedPosts)
        
        toast?.('Showing all posts', 'info')
      } catch (error) {
        console.error('Error reloading data:', error)
      }
    }
  }

  const handleRefresh = async () => {
    try {
      setJobsLoading(true)
      toast?.('Refreshing feed...', 'info')

      // Reload jobs and posts
      const [jobsResponse, postsResponse] = await Promise.all([
        jobApi.getJobs({ isActive: true, limit: jobsLimit }),
        postsApi.getPosts({ type: 'social', limit: postsLimit })
      ])

      setJobs(jobsResponse.jobs)
      // Transform posts to match SocialPost interface
      const transformedPosts = postsResponse.posts.map((post: any) => ({
        id: post._id,
        author: post.postedByOrganization?.name || post.postedBy?.name || 'Unknown User',
        username: post.postedBy?.email?.split('@')[0] || 'unknown',
        authorId: post.postedBy?._id || post.postedBy,
        content: post.content,
        postType: post.postType,
        commentsEnabled: post.commentsEnabled,
        createdAt: new Date(post.createdAt),
        likes: post.likes?.length || 0,
        comments: 0, // Don't show dummy counts, actual count loaded in detail view
        image: post.images?.[0],
        // Use organization profile picture if post is from organization, otherwise use user profile picture
        profilePicture: post.postedByOrganization?.profilePicture || post.postedBy?.profilePicture,
        postedByOrganization: post.postedByOrganization,
        hashtags: post.hashtags || [],
        // Job-specific fields
        title: post.title,
        company: post.company,
        location: post.location,
        salary: post.salary,
        type: post.type,
        description: post.description
      }))
      setSocialPosts(transformedPosts)
      toast?.('Feed refreshed!', 'success')
    } catch (error) {
      console.error('Error refreshing feed:', error)
      toast?.('Failed to refresh feed', 'error')
    } finally {
      setJobsLoading(false)
    }
  }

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
            <button
              onClick={handleRefresh}
              disabled={jobsLoading}
              className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200 border border-border-light/50 dark:border-border-dark/50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {jobsLoading ? (
                <Loader2 size={16} className="md:hidden animate-spin text-primary" />
              ) : (
                <RefreshCw size={16} className="md:hidden text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors" />
              )}
              {jobsLoading ? (
                <Loader2 size={18} className="hidden md:block animate-spin text-primary" />
              ) : (
                <RefreshCw size={18} className="hidden md:block text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors" />
              )}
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
              placeholder="Search jobs, companies, skills, or users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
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
              <>
                {searchQuery.length >= 10 && (
                  <button
                    onClick={handleSemanticSearch}
                    disabled={semanticLoading}
                    className={`mr-2 p-2 rounded-lg transition-all duration-200 ${isSemanticSearch
                      ? 'bg-primary text-black'
                      : 'text-primary hover:bg-primary/10'
                      } disabled:opacity-50`}
                    title="AI Semantic Search"
                  >
                    {semanticLoading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Sparkles size={16} />
                    )}
                  </button>
                )}
                <button
                  onClick={clearSearch}
                  className="mr-3 p-1 rounded-full text-text_secondary-light dark:text-text_secondary-dark hover:text-danger transition-colors duration-200"
                >
                  <X size={16} />
                </button>
              </>
            )}
          </div>

          {/* Unified Search Dropdown */}
          {isSearchFocused && searchQuery && (users.length > 0 || !usersLoading) && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-30 max-h-80 overflow-y-auto">
              {usersLoading ? (
                <div className="p-4 text-center">
                  <Loader2 size={20} className="animate-spin mx-auto text-primary" />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Searching...</p>
                </div>
              ) : users.length > 0 ? (
                <div className="p-2">
                  <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                    <Users size={12} className="inline mr-1" />
                    People ({users.length})
                  </div>
                  {users.slice(0, 3).map((searchUser) => (
                    <button
                      key={searchUser._id}
                      onClick={() => {
                        if (onOpenProfilePopup) {
                          onOpenProfilePopup(searchUser._id)
                        }
                        setIsSearchFocused(false)
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                    >
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {searchUser.profilePicture ? (
                          <img
                            src={searchUser.profilePicture}
                            alt={searchUser.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-medium text-xs">
                            {searchUser.name?.charAt(0)?.toUpperCase() || 'U'}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                          {searchUser.name}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {searchUser.email}
                        </p>
                      </div>
                      {searchUser.isProfessional && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                          Pro
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          )}

          {/* Search Suggestions */}
          {isSearchFocused && !searchQuery && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl shadow-xl p-3 z-20">
              <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">Quick searches:</div>
              <div className="flex flex-wrap gap-2">
                {['React', 'Remote', 'Senior', 'Full-time', 'Frontend', 'Backend'].map((suggestion) => (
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
        {(
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                <span className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">Filters:</span>
                {isSemanticSearch && semanticSearchParams && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                    <Sparkles size={12} />
                    <span>AI Search Active</span>
                  </div>
                )}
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
                    className={`flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium flex-shrink-0 transition-all duration-200 ${filter === key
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
                <button
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className={`flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium flex-shrink-0 transition-all duration-200 ${showAdvancedFilters
                    ? 'bg-primary text-black shadow-md shadow-primary/20'
                    : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-surface-dark hover:text-primary border border-border-light/50 dark:border-border-dark/50'
                    }`}
                >
                  <Filter size={16} />
                  <span>Advanced</span>
                </button>
              </div>
            </div>
            
            {/* Advanced Filters Panel */}
            {showAdvancedFilters && (
              <div className="bg-background-light dark:bg-background-dark rounded-lg p-4 border border-border-light/50 dark:border-border-dark/50 animate-in slide-in-from-top-2 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Post Type Filters */}
                  <div>
                    <h4 className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-3 flex items-center gap-2">
                      <Briefcase size={14} />
                      Content Type
                    </h4>
                    <div className="space-y-2">
                      {[
                        { key: 'jobs', label: 'Jobs', icon: '💼' },
                        { key: 'gigs', label: 'Gigs', icon: '⚡' },
                        { key: 'posts', label: 'Posts', icon: '💭' }
                      ].map(({ key, label, icon }) => (
                        <label
                          key={key}
                          className="flex items-center gap-2 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={postTypeFilters[key as keyof typeof postTypeFilters]}
                            onChange={(e) => setPostTypeFilters({
                              ...postTypeFilters,
                              [key]: e.target.checked
                            })}
                            className="w-4 h-4 rounded border-border-light dark:border-border-dark text-primary focus:ring-2 focus:ring-primary/50 cursor-pointer"
                          />
                          <span className="text-sm text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors">
                            {icon} {label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  {/* Time Filters */}
                  <div>
                    <h4 className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark mb-3 flex items-center gap-2">
                      <Calendar size={14} />
                      Posted Within
                    </h4>
                    <div className="space-y-2">
                      {[
                        { key: 'all', label: 'All Time' },
                        { key: '1h', label: 'Last Hour' },
                        { key: '24h', label: 'Last 24 Hours' },
                        { key: '7d', label: 'Last 7 Days' },
                        { key: '30d', label: 'Last 30 Days' }
                      ].map(({ key, label }) => (
                        <label
                          key={key}
                          className="flex items-center gap-2 cursor-pointer group"
                        >
                          <input
                            type="radio"
                            name="timeFilter"
                            checked={timeFilter === key}
                            onChange={() => setTimeFilter(key)}
                            className="w-4 h-4 border-border-light dark:border-border-dark text-primary focus:ring-2 focus:ring-primary/50 cursor-pointer"
                          />
                          <span className="text-sm text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors">
                            {label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Filter Summary */}
                <div className="mt-4 pt-4 border-t border-border-light/50 dark:border-border-dark/50 flex items-center justify-between">
                  <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                    Showing: {filteredJobs.length} jobs, {filteredSocialPosts.length} posts
                  </div>
                  <button
                    onClick={() => {
                      setPostTypeFilters({ jobs: true, gigs: true, posts: true })
                      setTimeFilter('all')
                    }}
                    className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Feed Container */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
        {/* Create Post - Only show when not searching */}
        {!searchQuery && <CreatePost onPost={handleCreatePost} />}

        {/* Unified Search Results */}
        {searchQuery ? (
          <div className="space-y-0">
            {/* Users Section */}
            {users.length > 0 && (
              <div className="border-b border-border-light/50 dark:border-border-dark/50">
                <div className="p-4 bg-gray-50/50 dark:bg-gray-800/50">
                  <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark flex items-center gap-2">
                    <Users size={20} />
                    People ({users.length})
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  {users.slice(0, 3).map((searchUser) => (
                    <div
                      key={searchUser._id}
                      className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {searchUser.profilePicture ? (
                            <img
                              src={searchUser.profilePicture}
                              alt={searchUser.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-white font-bold text-sm">
                              {searchUser.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {searchUser.name}
                          </h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {searchUser.email}
                          </p>
                          {searchUser.isProfessional && (
                            <span className="inline-block px-2 py-1 text-xs bg-primary/10 text-primary rounded-full mt-1">
                              Professional
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <FollowButton
                          targetUserId={searchUser._id}
                          targetUserName={searchUser.name}
                          className="text-xs"
                        />
                        <button
                          onClick={() => {
                            if (onOpenProfilePopup) {
                              onOpenProfilePopup(searchUser._id)
                            }
                          }}
                          className="px-3 py-1 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium text-xs"
                        >
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                  {users.length > 3 && (
                    <div className="text-center pt-2">
                      <button className="text-sm text-primary hover:text-primary/80 font-medium">
                        View all {users.length} people
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Organizations Section */}
            {organizations.length > 0 && (
              <div className="border-b border-border-light/50 dark:border-border-dark/50">
                <div className="p-4 bg-gray-50/50 dark:bg-gray-800/50">
                  <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark flex items-center gap-2">
                    <Building2 size={20} />
                    Organizations ({organizations.length})
                  </h3>
                </div>
                <div className="p-4 space-y-3">
                  {organizations.slice(0, 3).map((org) => (
                    <div
                      key={org._id || org.organizationId}
                      className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/40 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {org.profilePicture ? (
                            <img
                              src={org.profilePicture}
                              alt={org.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-primary font-bold text-sm">
                              {org.name?.charAt(0)?.toUpperCase() || 'O'}
                            </span>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {org.name}
                          </h4>
                          {org.industry && (
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {org.industry}
                            </p>
                          )}
                          {org.location && (
                            <p className="text-xs text-gray-400 dark:text-gray-500">
                              📍 {org.location}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          // Navigate to organization profile
                          setActiveTab('organization')
                        }}
                        className="px-3 py-1 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium text-xs"
                      >
                        View
                      </button>
                    </div>
                  ))}
                  {organizations.length > 3 && (
                    <div className="text-center pt-2">
                      <button className="text-sm text-primary hover:text-primary/80 font-medium">
                        View all {organizations.length} organizations
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Jobs Section */}
            {filteredJobs.length > 0 && (
              <div className="border-b border-border-light/50 dark:border-border-dark/50">
                <div className="p-4 bg-gray-50/50 dark:bg-gray-800/50">
                  <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark flex items-center gap-2">
                    <Briefcase size={20} />
                    Jobs ({filteredJobs.length})
                  </h3>
                </div>
                <div>
                  {filteredJobs.slice(0, 5).map((job, index) => (
                    <JobCard
                      key={job._id || job.id}
                      job={job}
                      onClick={() => onJobClick(job)}
                      isFirst={index === 0}
                    />
                  ))}
                  {filteredJobs.length > 5 && (
                    <div className="p-4 text-center border-t border-border-light/50 dark:border-border-dark/50">
                      <button className="text-sm text-primary hover:text-primary/80 font-medium">
                        View all {filteredJobs.length} jobs
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Posts Section */}
            {filteredSocialPosts.length > 0 && (
              <div>
                <div className="p-4 bg-gray-50/50 dark:bg-gray-800/50">
                  <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark flex items-center gap-2">
                    <MessageCircle size={20} />
                    Posts ({filteredSocialPosts.length})
                    {isSemanticSearch && (
                      <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">(Job-related only)</span>
                    )}
                  </h3>
                </div>
                <div>
                  {filteredSocialPosts.slice(0, 3).map((post) => (
                    <SocialPost key={post._id || post.id} post={post} onOpenProfilePopup={onOpenProfilePopup} onDelete={handlePostDelete} onPostClick={onPostClick} />
                  ))}
                  {filteredSocialPosts.length > 3 && (
                    <div className="p-4 text-center border-t border-border-light/50 dark:border-border-dark/50">
                      <button className="text-sm text-primary hover:text-primary/80 font-medium">
                        View all {filteredSocialPosts.length} posts
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* No Results */}
            {users.length === 0 && filteredJobs.length === 0 && filteredSocialPosts.length === 0 && !loading && !usersLoading && (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4 text-accent">🔍</div>
                <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  No Results Found
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4 max-w-md mx-auto">
                  We couldn't find any jobs, users, or posts matching "{searchQuery}". Try adjusting your search terms.
                </p>
                <button
                  onClick={clearSearch}
                  className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Normal Feed - Mixed Social Posts + Job Posts */
          <>
            {loading ? (
              <div className="p-12 text-center">
                <Loader2 size={32} className="animate-spin mx-auto mb-4 text-primary" />
                <p className="text-text_secondary-light dark:text-text_secondary-dark">Loading feed...</p>
              </div>
            ) : filteredJobs.length > 0 ? (
              <>
                {/* Interleave social posts with job posts */}
                {filteredJobs.map((job, index) => (
                  <React.Fragment key={job._id || job.id}>
                    <JobCard
                      job={job}
                      onClick={() => onJobClick(job)}
                      isFirst={job._id === filteredJobs[0]._id || job.id === filteredJobs[0].id}
                    />
                    {/* Insert social post every 3 job posts */}
                    {(index + 1) % 3 === 0 && filteredSocialPosts[Math.floor(index / 3)] && (
                      <SocialPost post={filteredSocialPosts[Math.floor(index / 3)]} onOpenProfilePopup={onOpenProfilePopup} onDelete={handlePostDelete} onPostClick={onPostClick} />
                    )}
                  </React.Fragment>
                ))}
                {/* Remaining social posts */}
                {filteredSocialPosts.slice(Math.ceil(filteredJobs.length / 3)).map((post) => (
                  <SocialPost key={post._id || post.id} post={post} onOpenProfilePopup={onOpenProfilePopup} onDelete={handlePostDelete} onPostClick={onPostClick} />
                ))}
              </>
            ) : (
              <>
                {/* Show social posts even when no jobs match */}
                {filteredSocialPosts.map((post) => (
                  <SocialPost key={post._id || post.id} post={post} onOpenProfilePopup={onOpenProfilePopup} onDelete={handlePostDelete} onPostClick={onPostClick} />
                ))}
              </>
            )}
          </>
        )}
      </div>

      <div className="p-4 text-center">
        {(jobs.length >= jobsLimit || socialPosts.length >= postsLimit) ? (
          <button
            onClick={async () => {
              const newJobsLimit = jobsLimit + 20
              const newPostsLimit = postsLimit + 10
              setJobsLoading(true)
              try {
                // Load more jobs and social posts in parallel
                const [jobsResponse, postsResponse] = await Promise.all([
                  jobApi.getJobs({ isActive: true, limit: newJobsLimit }),
                  postsApi.getPosts({ type: 'social', limit: newPostsLimit })
                ])

                const newJobsCount = jobsResponse.jobs.length - jobs.length
                const newPostsCount = postsResponse.posts.length - socialPosts.length

                // Update jobs
                setJobs(jobsResponse.jobs)
                setJobsLimit(newJobsLimit)

                // Transform and update social posts
                const transformedPosts = postsResponse.posts.map((post: any) => ({
                  id: post._id,
                  // Use organization name if post is from organization, otherwise use user name
                  author: post.postedByOrganization?.name || post.postedBy?.name || 'Unknown User',
                  username: post.postedBy?.email?.split('@')[0] || 'unknown',
                  authorId: post.postedBy?._id || post.postedBy,
                  content: post.content,
                  postType: post.postType,
                  commentsEnabled: post.commentsEnabled,
                  createdAt: new Date(post.createdAt),
                  likes: post.likes?.length || 0,
                  comments: 0, // Don't show dummy counts, actual count loaded in detail view
                  image: post.images?.[0],
                  // Use organization profile picture if post is from organization, otherwise use user profile picture
                  profilePicture: post.postedByOrganization?.profilePicture || post.postedBy?.profilePicture,
                  postedByOrganization: post.postedByOrganization,
                  hashtags: post.hashtags || [],
                  title: post.title,
                  company: post.company,
                  location: post.location,
                  salary: post.salary,
                  type: post.type,
                  description: post.description
                }))
                setSocialPosts(transformedPosts)
                setPostsLimit(newPostsLimit)

                const totalNew = newJobsCount + newPostsCount
                if (totalNew > 0) {
                  toast?.(`Loaded ${totalNew} more posts (${newJobsCount} jobs, ${newPostsCount} social)`, 'success')
                } else {
                  toast?.('No more posts available', 'info')
                }
              } catch (error) {
                console.error('Error loading more posts:', error)
                toast?.('Failed to load more posts', 'error')
              } finally {
                setJobsLoading(false)
              }
            }}
            disabled={jobsLoading}
            className="px-6 py-3 text-sm font-medium text-text_secondary-light dark:text-text_secondary-dark hover:text-primary hover:bg-primary/10 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto rounded-lg border border-border-light/50 dark:border-border-dark/50"
          >
            {jobsLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Loading more...
              </>
            ) : (
              <>
                <RefreshCw size={16} />
                Load more posts
              </>
            )}
          </button>
        ) : (
          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
            Showing all {jobs.length} jobs and {socialPosts.length} posts
          </p>
        )}
      </div>

    </div>
  )
}
