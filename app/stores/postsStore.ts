import { create } from 'zustand'
import { savedPostsApi, postsApi } from '../utils/api'

interface PostLikeStatus {
  isLiked: boolean
  likeCount: number
}

interface PostsState {
  // Cache for saved posts (postId -> isSaved)
  savedPostsCache: Map<string, boolean>
  
  // Cache for like status (postId -> { isLiked, likeCount })
  likeStatusCache: Map<string, PostLikeStatus>
  
  // Cache for job like status (jobId -> { isLiked, likeCount })
  jobLikeStatusCache: Map<string, PostLikeStatus>
  
  // Loading states
  isLoadingSaved: boolean
  isLoadingLikes: boolean
  isLoadingJobLikes: boolean
  cacheInitialized: boolean  // Indicates if initial cache load was attempted
  
  // Actions
  loadSavedPosts: (userId: string) => Promise<void>
  loadLikeStatuses: (postIds: string[], userId?: string) => Promise<void>
  loadJobLikeStatuses: (jobIds: string[], userId?: string) => Promise<void>
  toggleSavedPost: (userId: string, postId: string) => Promise<boolean>
  toggleLike: (postId: string, userId: string) => Promise<PostLikeStatus>
  toggleJobLike: (jobId: string, userId: string) => Promise<PostLikeStatus>
  isSaved: (postId: string) => boolean
  getLikeStatus: (postId: string) => PostLikeStatus | undefined
  getJobLikeStatus: (jobId: string) => PostLikeStatus | undefined
  clearCache: () => void
  forceRefresh: (userId: string) => Promise<void>  // Force reload cache
}

export const usePostsStore = create<PostsState>((set, get) => ({
  savedPostsCache: new Map(),
  likeStatusCache: new Map(),
  jobLikeStatusCache: new Map(),
  isLoadingSaved: false,
  isLoadingLikes: false,
  isLoadingJobLikes: false,
  cacheInitialized: false,

  loadSavedPosts: async (userId: string) => {
    // Don't reload if already initialized or currently loading
    if (get().isLoadingSaved || get().cacheInitialized) return
    
    set({ isLoadingSaved: true })
    try {
      // Fetch all saved posts once
      const response = await savedPostsApi.getSavedPosts(userId, { limit: 1000 })
      const savedMap = new Map<string, boolean>()
      
      response.posts.forEach((post: any) => {
        savedMap.set(post.id || post._id, true)
      })
      
      set({ savedPostsCache: savedMap, cacheInitialized: true })
    } catch (error) {
      console.error('Failed to load saved posts:', error)
      set({ cacheInitialized: true })  // Mark as initialized even on error
    } finally {
      set({ isLoadingSaved: false })
    }
  },

  loadLikeStatuses: async (postIds: string[], userId?: string) => {
    if (get().isLoadingLikes) return
    
    // Filter out posts that are already cached
    const currentCache = get().likeStatusCache
    const uncachedPostIds = postIds.filter(id => !currentCache.has(id))
    
    console.log(`[postsStore] loadLikeStatuses called with ${postIds.length} posts, ${uncachedPostIds.length} uncached`)
    
    if (uncachedPostIds.length === 0) {
      // All posts already cached, skip API calls
      console.log('[postsStore] All posts cached, skipping API calls')
      return
    }
    
    set({ isLoadingLikes: true })
    try {
      // Only load like statuses for uncached posts
      const likeMap = new Map(currentCache)
      
      console.log(`[postsStore] Loading like statuses for: ${uncachedPostIds.join(', ')}`)
      
      await Promise.all(
        uncachedPostIds.map(async (postId) => {
          try {
            const status = await postsApi.getLikeStatus(postId, userId)
            likeMap.set(postId, {
              isLiked: status.isLiked || false,
              likeCount: status.likeCount || 0
            })
          } catch (error) {
            console.error(`Failed to load like status for ${postId}:`, error)
            likeMap.set(postId, { isLiked: false, likeCount: 0 })
          }
        })
      )
      
      set({ likeStatusCache: likeMap })
      console.log(`[postsStore] Cache now has ${likeMap.size} posts`)
    } catch (error) {
      console.error('Failed to load like statuses:', error)
    } finally {
      set({ isLoadingLikes: false })
    }
  },

  loadJobLikeStatuses: async (jobIds: string[], userId?: string) => {
    if (get().isLoadingJobLikes) return
    
    // Filter out jobs that are already cached
    const currentCache = get().jobLikeStatusCache
    const uncachedJobIds = jobIds.filter(id => !currentCache.has(id))
    
    console.log(`[postsStore] loadJobLikeStatuses called with ${jobIds.length} jobs, ${uncachedJobIds.length} uncached`)
    
    if (uncachedJobIds.length === 0) {
      // All jobs already cached, skip API calls
      console.log('[postsStore] All jobs cached, skipping API calls')
      return
    }
    
    set({ isLoadingJobLikes: true })
    try {
      // Only load like statuses for uncached jobs
      const likeMap = new Map(currentCache)
      
      console.log(`[postsStore] Loading job like statuses for: ${uncachedJobIds.join(', ')}`)
      
      await Promise.all(
        uncachedJobIds.map(async (jobId) => {
          try {
            const url = userId ? `/api/jobs/${jobId}/like?userId=${userId}` : `/api/jobs/${jobId}/like`
            const response = await fetch(url)
            const data = await response.json()
            
            if (data.success) {
              likeMap.set(jobId, {
                isLiked: data.isLiked || false,
                likeCount: data.likeCount || 0
              })
            } else {
              likeMap.set(jobId, { isLiked: false, likeCount: 0 })
            }
          } catch (error) {
            console.error(`Failed to load job like status for ${jobId}:`, error)
            likeMap.set(jobId, { isLiked: false, likeCount: 0 })
          }
        })
      )
      
      set({ jobLikeStatusCache: likeMap })
      console.log(`[postsStore] Job cache now has ${likeMap.size} jobs`)
    } catch (error) {
      console.error('Failed to load job like statuses:', error)
    } finally {
      set({ isLoadingJobLikes: false })
    }
  },

  toggleSavedPost: async (userId: string, postId: string) => {
    try {
      const response = await savedPostsApi.toggleSavedPost(userId, postId)
      const newSavedState = response.isSaved
      
      // Update cache
      const savedMap = new Map(get().savedPostsCache)
      if (newSavedState) {
        savedMap.set(postId, true)
      } else {
        savedMap.delete(postId)
      }
      set({ savedPostsCache: savedMap })
      
      return newSavedState
    } catch (error) {
      console.error('Failed to toggle saved post:', error)
      throw error
    }
  },

  toggleLike: async (postId: string, userId: string) => {
    try {
      const response = await postsApi.toggleLike(postId, userId)
      const newStatus = {
        isLiked: response.isLiked,
        likeCount: response.likeCount
      }
      
      // Update cache
      const likeMap = new Map(get().likeStatusCache)
      likeMap.set(postId, newStatus)
      set({ likeStatusCache: likeMap })
      
      return newStatus
    } catch (error) {
      console.error('Failed to toggle like:', error)
      throw error
    }
  },

  toggleJobLike: async (jobId: string, userId: string) => {
    try {
      const response = await fetch(`/api/jobs/${jobId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      })
      const data = await response.json()
      
      if (!data.success) throw new Error('Failed to toggle job like')
      
      const newStatus = {
        isLiked: data.isLiked,
        likeCount: data.likeCount
      }
      
      // Update cache
      const likeMap = new Map(get().jobLikeStatusCache)
      likeMap.set(jobId, newStatus)
      set({ jobLikeStatusCache: likeMap })
      
      return newStatus
    } catch (error) {
      console.error('Failed to toggle job like:', error)
      throw error
    }
  },

  isSaved: (postId: string) => {
    return get().savedPostsCache.get(postId) || false
  },

  getLikeStatus: (postId: string) => {
    return get().likeStatusCache.get(postId)
  },

  getJobLikeStatus: (jobId: string) => {
    return get().jobLikeStatusCache.get(jobId)
  },

  clearCache: () => {
    set({
      savedPostsCache: new Map(),
      likeStatusCache: new Map(),
      jobLikeStatusCache: new Map(),
      cacheInitialized: false
    })
  },

  forceRefresh: async (userId: string) => {
    // Clear cache and reload
    set({ cacheInitialized: false })
    await get().loadSavedPosts(userId)
  }
}))
