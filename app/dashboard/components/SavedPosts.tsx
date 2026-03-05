'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { ArrowLeft, Bookmark, Loader2, FolderPlus, Folder, FolderOpen, MoreHorizontal, Trash2, Plus, X } from 'lucide-react'
import JobCard from './JobCard'
import SocialPost from './SocialPost'
import JobDetailsPage from './JobDetailsPage'
import { useUserStore as useUser } from '../../stores/userStore'
import { usePostsStore } from '../../stores/postsStore'
import { savedPostsApi } from '../../utils/api'

interface SavedPostsProps {
  onBack: () => void
  onOpenProfilePopup?: (userId: string) => void
}

interface Collection {
  id: string
  name: string
  postIds: string[]
  createdAt: number
}

const COLLECTIONS_KEY = 'fyphire_saved_collections'

function loadCollections(userId: string): Collection[] {
  try {
    const raw = localStorage.getItem(`${COLLECTIONS_KEY}_${userId}`)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveCollections(userId: string, cols: Collection[]) {
  localStorage.setItem(`${COLLECTIONS_KEY}_${userId}`, JSON.stringify(cols))
}

export default function SavedPosts({ onBack, onOpenProfilePopup }: SavedPostsProps) {
  const { user } = useUser()
  const { loadSavedPosts: loadSavedCache, loadLikeStatuses } = usePostsStore()
  const [savedJobs, setSavedJobs] = useState<any[]>([])
  const [savedPosts, setSavedPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [activeFilter, setActiveFilter] = useState<'all' | 'jobs' | 'posts' | string>('all')
  const [collections, setCollections] = useState<Collection[]>([])
  const [showNewColInput, setShowNewColInput] = useState(false)
  const [newColName, setNewColName] = useState('')
  const [addingToPostId, setAddingToPostId] = useState<string | null>(null)
  const [collectionMenuId, setCollectionMenuId] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (user) {
      loadSavedPosts()
      setCollections(loadCollections(user._id))
    }
  }, [user])

  // Close menus on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAddingToPostId(null)
        setCollectionMenuId(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const loadSavedPosts = async () => {
    if (!user) return
    try {
      setLoading(true)
      const response = await savedPostsApi.getSavedPosts(user._id)
      const allItems = response.posts || []
      // The API returns a unified sorted list — split by postType
      setSavedJobs(allItems.filter((item: any) => item.postType === 'job'))
      setSavedPosts(allItems.filter((item: any) => item.postType !== 'job'))
    } catch (error) {
      console.error('Failed to load saved posts:', error)
    } finally {
      setLoading(false)
    }
  }

  // Preload postsStore cache when component mounts (not after posts load)
  useEffect(() => {
    if (!user) return

    // Load all saved posts cache - EAGERLY on mount
    loadSavedCache(user._id)
  }, [user, loadSavedCache])

  // Load like statuses when savedPosts are available
  const postIdsString = useMemo(() => 
    savedPosts.map(p => p.id).join(','), 
    [savedPosts.length, savedPosts[0]?.id, savedPosts[savedPosts.length - 1]?.id]
  )
  
  useEffect(() => {
    if (!user || savedPosts.length === 0) return

    // Load like statuses for all visible saved posts
    const postIds = savedPosts.map(p => p.id)
    loadLikeStatuses(postIds, user._id)
  }, [user, postIdsString, loadLikeStatuses]) // Only re-run if post IDs change

  const handleUnsave = async (postId: string, type: 'job' | 'post') => {
    if (!user) return
    try {
      if (type === 'post') {
        await savedPostsApi.toggleSavedPost(user._id, postId)
        setSavedPosts(prev => prev.filter(post => post.id !== postId))
        // Remove from all collections
        const updated = collections.map(c => ({ ...c, postIds: c.postIds.filter(id => id !== postId) }))
        setCollections(updated)
        saveCollections(user._id, updated)
      } else {
        setSavedJobs(prev => prev.filter(job => job.id !== postId))
      }
    } catch (error) {
      console.error('Failed to unsave:', error)
    }
  }

  const createCollection = () => {
    if (!user || !newColName.trim()) return
    const newCol: Collection = {
      id: `col_${Date.now()}`,
      name: newColName.trim(),
      postIds: [],
      createdAt: Date.now(),
    }
    const updated = [...collections, newCol]
    setCollections(updated)
    saveCollections(user._id, updated)
    setNewColName('')
    setShowNewColInput(false)
  }

  const deleteCollection = (colId: string) => {
    if (!user) return
    const updated = collections.filter(c => c.id !== colId)
    setCollections(updated)
    saveCollections(user._id, updated)
    if (activeFilter === colId) setActiveFilter('all')
  }

  const assignToCollection = (postId: string, colId: string) => {
    if (!user) return
    const updated = collections.map(c => {
      if (c.id !== colId) return c
      const already = c.postIds.includes(postId)
      return { ...c, postIds: already ? c.postIds.filter(id => id !== postId) : [...c.postIds, postId] }
    })
    setCollections(updated)
    saveCollections(user._id, updated)
  }

  if (selectedJob) {
    return <JobDetailsPage job={selectedJob} onBack={() => setSelectedJob(null)} />
  }

  const totalCount = savedJobs.length + savedPosts.length

  const getFilteredItems = () => {
    if (activeFilter === 'all') return { jobs: savedJobs, posts: savedPosts }
    if (activeFilter === 'jobs') return { jobs: savedJobs, posts: [] }
    if (activeFilter === 'posts') return { jobs: [], posts: savedPosts }
    // Collection filter
    const col = collections.find(c => c.id === activeFilter)
    if (!col) return { jobs: [], posts: [] }
    return {
      jobs: savedJobs.filter(j => col.postIds.includes(j.id)),
      posts: savedPosts.filter(p => col.postIds.includes(p.id)),
    }
  }

  const { jobs: filteredJobs, posts: filteredPosts } = getFilteredItems()
  const activeCollection = typeof activeFilter === 'string' && activeFilter.startsWith('col_')
    ? collections.find(c => c.id === activeFilter)
    : null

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
                {activeCollection
                  ? `${activeCollection.postIds.length} in "${activeCollection.name}"`
                  : `${totalCount} saved ${totalCount === 1 ? 'item' : 'items'}`}
              </p>
            </div>
            {/* New Collection Button */}
            <button
              onClick={() => setShowNewColInput(!showNewColInput)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary border border-primary/30 rounded-full hover:bg-primary/10 transition-colors"
            >
              <FolderPlus size={15} />
              New
            </button>
          </div>

          {/* New Collection Input */}
          {showNewColInput && (
            <div className="flex gap-2 mb-3 p-3 bg-background-light dark:bg-background-dark rounded-xl border border-border-light dark:border-border-dark">
              <input
                autoFocus
                value={newColName}
                onChange={(e) => setNewColName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') createCollection(); if (e.key === 'Escape') setShowNewColInput(false) }}
                placeholder="Collection name..."
                className="flex-1 bg-transparent text-sm text-text_primary-light dark:text-text_primary-dark focus:outline-none"
              />
              <button
                onClick={createCollection}
                disabled={!newColName.trim()}
                className="px-3 py-1 bg-primary text-black rounded-lg text-xs font-semibold disabled:opacity-40"
              >
                Create
              </button>
              <button onClick={() => setShowNewColInput(false)} className="text-text_secondary-light dark:text-text_secondary-dark">
                <X size={16} />
              </button>
            </div>
          )}

          {/* Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setActiveFilter('all')}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeFilter === 'all'
                ? 'bg-primary text-black'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-background-dark'
                }`}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => setActiveFilter('posts')}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeFilter === 'posts'
                ? 'bg-primary text-black'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-background-dark'
                }`}
            >
              Posts ({savedPosts.length})
            </button>
            <button
              onClick={() => setActiveFilter('jobs')}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeFilter === 'jobs'
                ? 'bg-primary text-black'
                : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-background-dark'
                }`}
            >
              Jobs ({savedJobs.length})
            </button>
            {/* Collection filters */}
            {collections.map(col => (
              <div key={col.id} className="flex-shrink-0 relative" ref={collectionMenuId === col.id ? menuRef : undefined}>
                <button
                  onClick={() => setActiveFilter(activeFilter === col.id ? 'all' : col.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeFilter === col.id
                    ? 'bg-primary text-black'
                    : 'text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-background-dark border border-border-light dark:border-border-dark'
                    }`}
                >
                  {activeFilter === col.id ? <FolderOpen size={14} /> : <Folder size={14} />}
                  {col.name} ({col.postIds.length})
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setCollectionMenuId(collectionMenuId === col.id ? null : col.id) }}
                  className="absolute -right-1 -top-1 w-5 h-5 bg-surface-light dark:bg-surface-dark rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity border border-border-light dark:border-border-dark text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500"
                >
                  <X size={10} />
                </button>
                {collectionMenuId === col.id && (
                  <div className="absolute top-full mt-1 right-0 z-20 bg-surface-light dark:bg-surface-dark rounded-xl shadow-xl border border-border-light dark:border-border-dark p-2 min-w-[140px]">
                    <button
                      onClick={() => { deleteCollection(col.id); setCollectionMenuId(null) }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                      Delete collection
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : !loading && filteredJobs.length === 0 && filteredPosts.length === 0 ? (
          <div className="text-center py-20 px-4">
            <div className="text-6xl mb-4">{activeCollection ? '📂' : '🔖'}</div>
            <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
              {activeCollection ? `"${activeCollection.name}" is empty` : 'Nothing saved yet'}
            </h2>
            <p className="text-text_secondary-light dark:text-text_secondary-dark">
              {activeCollection
                ? 'Add posts to this collection using the ⊕ button on any saved post'
                : 'Save posts and jobs to view them here'}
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
                onViewUser={onOpenProfilePopup}
              />
            ))}

            {/* Saved Posts */}
            {filteredPosts.map((post) => (
              <div key={post.id} className="relative group">
                {/* Add to Collection button */}
                <div className="absolute top-3 right-3 z-10" ref={addingToPostId === post.id ? menuRef : undefined}>
                  <button
                    onClick={(e) => { e.stopPropagation(); setAddingToPostId(addingToPostId === post.id ? null : post.id) }}
                    title="Add to collection"
                    className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 bg-surface-light dark:bg-surface-dark rounded-full flex items-center justify-center border border-border-light dark:border-border-dark shadow-md text-text_secondary-light dark:text-text_secondary-dark hover:text-primary"
                  >
                    <FolderPlus size={14} />
                  </button>
                  {addingToPostId === post.id && collections.length > 0 && (
                    <div className="absolute top-full mt-1 right-0 z-20 bg-surface-light dark:bg-surface-dark rounded-xl shadow-xl border border-border-light dark:border-border-dark p-2 min-w-[180px]">
                      <p className="text-xs font-semibold text-text_secondary-light dark:text-text_secondary-dark px-2 mb-1">Add to collection</p>
                      {collections.map(col => (
                        <button
                          key={col.id}
                          onClick={() => { assignToCollection(post.id, col.id); setAddingToPostId(null) }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors"
                        >
                          {col.postIds.includes(post.id) ? (
                            <FolderOpen size={14} className="text-primary" />
                          ) : (
                            <Folder size={14} />
                          )}
                          <span className="flex-1 text-left truncate">{col.name}</span>
                          {col.postIds.includes(post.id) && (
                            <span className="text-xs text-primary font-semibold">✓</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                  {addingToPostId === post.id && collections.length === 0 && (
                    <div className="absolute top-full mt-1 right-0 z-20 bg-surface-light dark:bg-surface-dark rounded-xl shadow-xl border border-border-light dark:border-border-dark p-3 min-w-[200px]">
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark text-center">
                        No collections yet.<br />
                        <button
                          onClick={() => { setShowNewColInput(true); setAddingToPostId(null) }}
                          className="text-primary font-medium hover:underline"
                        >
                          Create one
                        </button>
                      </p>
                    </div>
                  )}
                </div>
                <SocialPost
                  post={post}
                  onOpenProfilePopup={onOpenProfilePopup}
                  onDelete={(postId) => { setSavedPosts(prev => prev.filter(p => p.id !== postId)) }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
