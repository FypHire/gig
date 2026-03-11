'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X, Loader2,Home, Star, Globe, Briefcase, RefreshCw, Filter, User, Users, MessageCircle, Sparkles, Calendar, Building2 } from 'lucide-react'
import JobCard from './JobCard'
import CreatePost from './CreatePost'
import SocialPost from './SocialPost'
import { timeAgo } from '../../utils/dateUtils'
import { useToast } from '../../components/ToastProvider'
import { useUserStore as useUser } from '../../stores/userStore'
import { usePostsStore } from '../../stores/postsStore'
import { jobApi, postsApi, userApi, ApiError } from '../../utils/api'
import SyncButton from './SyncButton'
import { analyzeSearchQuery, filterJobsBySemanticParams, rankJobsByRelevance, filterSocialPostsBySemanticParams, rankSocialPostsByRelevance, SemanticSearchParams } from '../../utils/semanticSearch'
import { useDashboardStore } from '../../stores/dashboardStore'
import { useJobStore } from '../../stores/jobStore'
import { useSearchStore } from '../../stores/searchStore'

export default function JobFeed() {
  const router = useRouter()
  const { user, isProfessional, professionalDetails } = useUser()
  const { loadSavedPosts, loadLikeStatuses, loadJobLikeStatuses } = usePostsStore()
  const { setActiveTab, setSelectedJob: onJobClick, setProfilePopupUserId, setSelectedPostId } = useDashboardStore()
  const onOpenProfilePopup = setProfilePopupUserId
  const onPostClick = setSelectedPostId

  const {
    jobs, setJobs,
    socialPosts, setSocialPosts,
    users, setUsers,
    organizations, setOrganizations,
    loading, setLoading,
    jobsLoading, setJobsLoading,
    usersLoading, setUsersLoading,
    jobsLimit, setJobsLimit,
    postsLimit, setPostsLimit,
    showAdvancedFilters, setShowAdvancedFilters,
  } = useJobStore()

  const {
    filter, setFilter,
    searchQuery, setSearchQuery,
    postTypeFilters, setPostTypeFilters,
    timeFilter, setTimeFilter,
    isSemanticSearch, setIsSemanticSearch,
    semanticSearchParams, setSemanticSearchParams,
    semanticLoading, setSemanticLoading,
  } = useSearchStore()

  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()

  // Trending skills state
  const [trendingSkills, setTrendingSkills] = useState<Array<{ name: string; jobs: number; formattedJobs: string }>>([])
  const [trendingSkillsLoading, setTrendingSkillsLoading] = useState(true)



  // Helper function to transform posts (extracted for reuse)
  const transformPost = (post: any) => ({
    id: post._id,
    author: post.postedByOrganization?.name || post.postedBy?.name || 'Unknown User',
    username: post.postedBy?.username || post.postedBy?.email?.split('@')[0] || 'unknown',
    authorId: post.postedBy?._id || post.postedBy,
    content: post.content,
    postType: post.postType,
    commentsEnabled: post.commentsEnabled,
    createdAt: new Date(post.createdAt),
    likes: post.likeCount || 0, // Use likeCount from new structure
    comments: post.commentCount || 0, // Use commentCount from new structure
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
  })

  // Load jobs and posts on component mount - OPTIMIZED: Load in parallel
  useEffect(() => {
    let isCancelled = false

    const loadData = async () => {
      try {
        setLoading(true)

        // Load jobs and posts in parallel for faster loading
        const [jobsResponse, postsResponse] = await Promise.all([
          jobApi.getJobs({ isActive: true, limit: jobsLimit }),
          postsApi.getPosts({ type: 'social', limit: postsLimit })
        ])

        // Only update state if component is still mounted
        if (!isCancelled) {
          setJobs(jobsResponse.jobs)

          // Transform posts to match SocialPost interface
          const transformedPosts = postsResponse.posts.map(transformPost)
          setSocialPosts(transformedPosts)
        }

      } catch (error) {
        if (!isCancelled) {
          console.error('Error loading data:', error)
          toast?.('Failed to load data', 'error')
        }
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    loadData()

    // Cleanup function to cancel requests if component unmounts
    return () => {
      isCancelled = true
    }
  }, [])

  // Load trending skills on mount
  useEffect(() => {
    const fetchTrendingSkills = async () => {
      try {
        setTrendingSkillsLoading(true)
        const response = await fetch('/api/jobs/trending-skills')
        const data = await response.json()
        
        if (data.success && data.skills) {
          setTrendingSkills(data.skills)
        }
      } catch (error) {
        console.error('Error fetching trending skills:', error)
        // Keep empty array on error, component will show nothing or fallback
      } finally {
        setTrendingSkillsLoading(false)
      }
    }

    fetchTrendingSkills()
  }, [])

  // Handle post deletion
  const handlePostDelete = (postId: string) => {
    setSocialPosts(socialPosts.filter(post => post.id !== postId))
  }

  // Refresh posts periodically to get real-time updates - OPTIMIZED: Only refresh when tab is visible
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    const refreshPosts = async () => {
      // Only refresh if tab is visible (saves resources)
      if (document.hidden) return

      try {
        const postsResponse = await postsApi.getPosts({ type: 'social', limit: postsLimit })
        const transformedPosts = postsResponse.posts.map(transformPost)
        setSocialPosts(transformedPosts)
      } catch (error) {
        console.error('Error refreshing posts:', error)
      }
    }

    // Refresh every 60 seconds (reduced from 30s to save resources)
    interval = setInterval(refreshPosts, 60000)

    // Also refresh when tab becomes visible
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refreshPosts()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (interval) clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [postsLimit])

  // Preload postsStore cache when component mounts (not after posts load)
  useEffect(() => {
    if (!user) return

    // Load all saved posts once for caching - EAGERLY on mount
    loadSavedPosts(user._id)
  }, [user, loadSavedPosts])

  // Load like statuses when socialPosts are available
  const postIdsString = useMemo(() =>
    socialPosts.map(p => p.id).join(','),
    [socialPosts.length, socialPosts[0]?.id, socialPosts[socialPosts.length - 1]?.id]
  )

  useEffect(() => {
    if (!user || socialPosts.length === 0) return

    // Load like statuses for all visible posts
    const postIds = socialPosts.map(p => p.id)
    loadLikeStatuses(postIds, user._id)
  }, [user, postIdsString, loadLikeStatuses]) // Only re-run if post IDs change

  // Load job like statuses when jobs are available
  const jobIdsString = useMemo(() =>
    jobs.map(j => j.id || (j as any)._id).join(','),
    [jobs.length, jobs[0]?.id || (jobs[0] as any)?._id, jobs[jobs.length - 1]?.id || (jobs[jobs.length - 1] as any)?._id]
  )

  useEffect(() => {
    if (!user || jobs.length === 0) return

    // Load like statuses for all visible jobs
    const jobIds = jobs.map(j => j.id || (j as any)._id)
    loadJobLikeStatuses(jobIds, user._id)
  }, [user, jobIdsString, loadJobLikeStatuses]) // Only re-run if job IDs change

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
        username: newPost.post.postedBy?.username || newPost.post.postedBy?.email?.split('@')[0] || 'unknown',
        content: newPost.post.content,
        postType: newPost.post.postType,
        commentsEnabled: newPost.post.commentsEnabled,
        createdAt: new Date(newPost.post.createdAt),
        likes: newPost.post.likeCount || 0,
        comments: newPost.post.commentCount || 0,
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
          // Transform using helper function - OPTIMIZED
          const transformedPosts = data.results.socialPosts.map((post: any) => ({
            ...transformPost(post),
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
    filteredJobs = filterJobsBySemanticParams(jobs, semanticSearchParams!)
    filteredJobs = rankJobsByRelevance(filteredJobs, semanticSearchParams!)

    filteredSocialPosts = filterSocialPostsBySemanticParams(socialPosts, semanticSearchParams!)
    filteredSocialPosts = rankSocialPostsByRelevance(filteredSocialPosts, semanticSearchParams!)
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

        const transformedPosts = postsResponse.posts.map(transformPost)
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

      // Reload jobs and posts in parallel - OPTIMIZED
      const [jobsResponse, postsResponse] = await Promise.all([
        jobApi.getJobs({ isActive: true, limit: jobsLimit }),
        postsApi.getPosts({ type: 'social', limit: postsLimit })
      ])

      setJobs(jobsResponse.jobs)
      // Transform posts using helper function - OPTIMIZED
      const transformedPosts = postsResponse.posts.map(transformPost)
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
    <div className="w-full mx-auto px-4 h-[calc(100vh)] flex flex-col overflow-hidden">
      {/* Header Section */}
      <div className="mb-4 md:mb-6 max-w-7xl mx-auto flex-shrink-0 w-full">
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

      {/* Grid Layout with Main Feed and Sidebar */}
      <div className="max-w-7xl mx-auto relative flex-1 overflow-hidden">
        <div className="flex gap-6 h-full">
          {/* Main Feed Content */}
          <div className="flex-1 min-w-0 overflow-y-auto custom-scrollbar">
            {/* Search and Filter Section - Sticky */}
            <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md pb-3">
              <div className="bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-xl rounded-lg border border-border-light/30 dark:border-border-dark/30 p-3 shadow-sm">

                {/* Compact Search Bar */}
                <div className="relative mb-3">
                  <div className={`relative flex items-center transition-all duration-200 border rounded-lg
              ${isSearchFocused
                      ? 'ring-1 ring-primary/40 border-primary'
                      : 'border-border-light/30 dark:border-border-dark/30'
                    } bg-background-light/50 dark:bg-background-dark/50`}
                  >
                    <div className="flex items-center pl-3 pr-2">
                      <Search size={16} className="text-text_secondary-light dark:text-text_secondary-dark" />
                    </div>
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search jobs, companies, skills, or users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                      className="flex-1 py-2.5 pr-2 bg-transparent text-sm text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light/70 dark:placeholder:text-text_secondary-dark/70 focus:outline-none"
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

                {/* Compact Filters */}
                {(
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <Filter size={14} className="text-text_secondary-light dark:text-text_secondary-dark" />
                        <span className="text-xs font-medium text-text_secondary-light dark:text-text_secondary-dark">Filters:</span>
                        {isSemanticSearch && semanticSearchParams && (
                          <div className="flex items-center gap-1 px-1.5 py-0.5 bg-primary/10 text-primary text-[10px] font-medium rounded-full">
                            <Sparkles size={10} />
                            <span>AI</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-1.5 overflow-x-auto flex-1">
                        {[
                          { key: 'all', label: 'All', icon: Home },
                          { key: 'high-match', label: 'Top Match', icon: Star },
                          { key: 'remote', label: 'Remote', icon: Globe }
                        ].map(({ key, label, icon: Icon }) => (
                          <button
                            key={key}
                            onClick={() => setFilter(key)}
                            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium flex-shrink-0 transition-all duration-200 ${filter === key
                              ? 'bg-primary text-black shadow-sm'
                              : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light/50 dark:hover:bg-background-dark/50 hover:text-primary border border-border-light/30 dark:border-border-dark/30'
                              }`}
                          >
                            <Icon size={12} />
                            <span>{label}</span>
                          </button>
                        ))}
                        <button
                          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium flex-shrink-0 transition-all duration-200 ${showAdvancedFilters
                            ? 'bg-primary text-black shadow-sm'
                            : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light/50 dark:hover:bg-background-dark/50 hover:text-primary border border-border-light/30 dark:border-border-dark/30'
                            }`}
                        >
                          <Filter size={12} />
                          <span>Advanced</span>
                        </button>
                      </div>
                    </div>

                    {/* Advanced Filters Panel */}
                    {showAdvancedFilters && (
                      <div className="mt-2 bg-background-light/50 dark:bg-background-dark/50 rounded-md p-3 border border-border-light/20 dark:border-border-dark/20 animate-in slide-in-from-top-2 duration-200">
                        <div className="grid grid-cols-2 gap-3">
                          {/* Post Type Filters */}
                          <div>
                            <h4 className="text-[10px] font-semibold text-text_secondary-light dark:text-text_secondary-dark mb-2 flex items-center gap-1 uppercase tracking-wide">
                              <Briefcase size={10} />
                              Content Type
                            </h4>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { key: 'jobs', label: 'Jobs', icon: '💼' },
                                { key: 'gigs', label: 'Gigs', icon: '⚡' },
                                { key: 'posts', label: 'Posts', icon: '💭' }
                              ].map(({ key, label, icon }) => (
                                <label
                                  key={key}
                                  className={`flex items-center gap-1 px-2 py-1 rounded-md cursor-pointer text-[10px] transition-all ${postTypeFilters[key as keyof typeof postTypeFilters]
                                      ? 'bg-primary/20 text-primary border border-primary/30'
                                      : 'bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark border border-border-light/20 dark:border-border-dark/20 hover:border-primary/30'
                                    }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={postTypeFilters[key as keyof typeof postTypeFilters]}
                                    onChange={(e) => setPostTypeFilters({ [key]: e.target.checked })}
                                    className="hidden"
                                  />
                                  <span>{icon} {label}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          {/* Time Filters */}
                          <div>
                            <h4 className="text-[10px] font-semibold text-text_secondary-light dark:text-text_secondary-dark mb-2 flex items-center gap-1 uppercase tracking-wide">
                              <Calendar size={10} />
                              Posted
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {[
                                { key: 'all', label: 'All' },
                                { key: '24h', label: '24h' },
                                { key: '7d', label: '7d' },
                                { key: '30d', label: '30d' }
                              ].map(({ key, label }) => (
                                <button
                                  key={key}
                                  onClick={() => setTimeFilter(key)}
                                  className={`px-2 py-1 rounded-md text-[10px] transition-all ${timeFilter === key
                                      ? 'bg-primary text-black'
                                      : 'bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark border border-border-light/20 dark:border-border-dark/20 hover:border-primary/30'
                                    }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Filter Summary */}
                        <div className="mt-3 pt-3 border-t border-border-light/30 dark:border-border-dark/30 flex items-center justify-between">
                          <div className="text-[10px] text-text_secondary-light dark:text-text_secondary-dark">
                            {filteredJobs.length} jobs, {filteredSocialPosts.length} posts
                          </div>
                          <button
                            onClick={() => {
                              setPostTypeFilters({ jobs: true, gigs: true, posts: true })
                              setTimeFilter('all')
                            }}
                            className="text-[10px] text-primary hover:text-primary/80 font-medium transition-colors"
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Feed Container */}
            <div className="bg-surface-light/50 dark:bg-surface-dark/50 backdrop-blur-sm rounded-xl border border-border-light/20 dark:border-border-dark/20 overflow-hidden">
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
                              <SyncButton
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
                                if (org.slug) {
                                  router.push(`/org/${org.slug}`)
                                } else {
                                  console.warn('Organization missing slug:', org)
                                }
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
                            onViewUser={onOpenProfilePopup}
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
                    // Skeleton loaders for better perceived performance - OPTIMIZED
                    <div className="space-y-4">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="bg-surface-light dark:bg-surface-dark rounded-lg p-4 animate-pulse">
                          <div className="flex gap-3 mb-3">
                            <div className="w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
                            <div className="flex-1">
                              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/3 mb-2"></div>
                              <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/4"></div>
                            </div>
                          </div>
                          <div className="h-20 bg-gray-300 dark:bg-gray-700 rounded mb-3"></div>
                          <div className="flex gap-2">
                            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-20"></div>
                            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-20"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : filteredJobs.length > 0 ? (
                    <>
                      {/* Interleave social posts with job posts */}
                      {filteredJobs.map((job, index) => (
                        <React.Fragment key={job._id || job.id}>
                          <JobCard
                            job={job}
                            onClick={() => onJobClick(job)}
                            onViewUser={onOpenProfilePopup}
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
                        username: post.postedBy?.username || post.postedBy?.email?.split('@')[0] || 'unknown',
                        authorId: post.postedBy?._id || post.postedBy,
                        content: post.content,
                        postType: post.postType,
                        commentsEnabled: post.commentsEnabled,
                        createdAt: new Date(post.createdAt),
                        likes: post.likeCount || 0,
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

          {/*Right Sidebar - Fixed Position*/}
          <div className="hidden lg:block w-[320px] flex-shrink-0 overflow-y-auto custom-scrollbar">
            <div className="sticky top-0 space-y-4 w-[320px] pr-4">
              {/* Trending Skills Section */}
              <div className="relative overflow-hidden bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-xl rounded-xl border border-border-light/30 dark:border-border-dark/30 p-3 shadow-lg">
                {/* Glassmorphic shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shine"></div>

                <div className="relative z-10">
                  <h3 className="text-xs font-bold text-text_primary-light dark:text-text_primary-dark mb-3 flex items-center gap-2 uppercase tracking-wide">
                    <Sparkles size={14} className="text-primary" />
                    Trending Skills
                  </h3>
                  
                  {trendingSkillsLoading ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 size={16} className="animate-spin text-primary" />
                    </div>
                  ) : trendingSkills.length === 0 ? (
                    <div className="text-center py-4">
                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                        No trending skills yet
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {trendingSkills.slice(0, 5).map((skill, index) => {
                        // Generate color based on index
                        const colors = [
                          'bg-yellow-500',
                          'bg-blue-500',
                          'bg-cyan-500',
                          'bg-green-600',
                          'bg-blue-600',
                          'bg-purple-500',
                          'bg-pink-500',
                          'bg-red-500',
                          'bg-orange-500',
                          'bg-teal-500'
                        ]
                        const color = colors[index % colors.length]
                        
                        return (
                          <button
                            key={skill.name}
                            onClick={() => setSearchQuery(skill.name)}
                            className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-background-light/50 dark:hover:bg-background-dark/50 transition-all duration-200 group"
                          >
                            <div className="flex items-center gap-2">
                              <div className={`w-6 h-6 ${color} rounded flex items-center justify-center text-white text-[10px] font-bold shadow-sm`}>
                                {skill.name.substring(0, 2).toUpperCase()}
                              </div>
                              <span className="text-xs font-medium text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors">
                                {skill.name}
                              </span>
                            </div>
                            <span className="text-[9px] text-text_secondary-light dark:text-text_secondary-dark font-medium">
                              {skill.formattedJobs}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Recommended Jobs Section */}
              <div className="relative overflow-hidden bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-xl rounded-xl border border-border-light/30 dark:border-border-dark/30 p-3 shadow-lg">
                {/* Glassmorphic shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shine" style={{ animationDelay: '2s' }}></div>

                <div className="relative z-10">
                  <h3 className="text-xs font-bold text-text_primary-light dark:text-text_primary-dark mb-3 uppercase tracking-wide">
                    Recommended
                  </h3>
                  <div className="space-y-2">
                    {filteredJobs.slice(0, 3).map((job, index) => (
                      <button
                        key={job._id || index}
                        onClick={() => onJobClick(job)}
                        className="w-full p-2 rounded-lg border border-border-light/20 dark:border-border-dark/20 hover:border-primary/50 hover:bg-background-light/30 dark:hover:bg-background-dark/30 transition-all duration-200 text-left group"
                      >
                        <div className="flex items-start gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-accent/20 rounded flex items-center justify-center flex-shrink-0">
                            <Building2 size={14} className="text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-semibold text-text_primary-light dark:text-text_primary-dark group-hover:text-primary transition-colors line-clamp-1">
                              {job.title}
                            </h4>
                            <p className="text-[10px] text-text_secondary-light dark:text-text_secondary-dark line-clamp-1">
                              {job.company || job.postedBy?.name || 'Company'}
                            </p>
                            {job.salary && (
                              <p className="text-[10px] font-medium text-primary mt-0.5">
                                {job.salary}
                              </p>
                            )}
                          </div>
                        </div>
                        {job.type && (
                          <div className="mt-1.5 flex items-center gap-1">
                            <span className="text-[9px] px-1.5 py-0.5 bg-primary/10 text-primary rounded-full font-medium">
                              {job.type}
                            </span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}
