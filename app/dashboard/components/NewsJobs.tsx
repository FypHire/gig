'use client'

import React, { useState, useEffect } from 'react'
import { Newspaper, Briefcase, X, Calendar, ExternalLink, TrendingUp, Loader2 } from 'lucide-react'

interface NewsItem {
    id: string
    title: string
    summary: string
    content: string
    category: 'news' | 'job-opening'
    image?: string
    source: string
    date: Date | string
    readTime: string
    tags: string[]
    url?: string
    // DEV.to specific fields
    author?: {
        name: string
        username: string
        profileImage?: string
        website?: string
    }
    stats?: {
        comments: number
        reactions: number
        positiveReactions: number
    }
    slug?: string
    language?: string
    // Job opening specific fields
    status?: 'active' | 'closing-soon' | 'expired' | 'draft'
    deadline?: Date | string
    daysUntilDeadline?: number
}

interface NewsResponse {
    news: NewsItem[]
    pagination: {
        limit: number
        offset: number
        count: number
        total: number
        page: number
        hasMore: boolean
        nextPage: number | null
    }
}

export default function NewsJobs() {
    const [selectedCategory, setSelectedCategory] = useState<'all' | 'news' | 'job-opening'>('all')
    const [selectedItem, setSelectedItem] = useState<NewsItem | null>(null)
    const [viewMode, setViewMode] = useState<'grid' | 'article'>('grid')
    const [newsItems, setNewsItems] = useState<NewsItem[]>([])
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [pagination, setPagination] = useState({
        limit: 0,
        offset: 0,
        count: 0,
        total: 0,
        page: 1,
        hasMore: true,
        nextPage: null as number | null
    })
    const [retryCount, setRetryCount] = useState(0)
    const [jobOpenings, setJobOpenings] = useState<NewsItem[]>([])
    const [loadingJobs, setLoadingJobs] = useState(false)

    // Combine news and job openings
    const allItems = [...newsItems, ...jobOpenings]
    
    // Debug logging
    useEffect(() => {
        console.log('📊 News items:', newsItems.length)
        console.log('💼 Job openings:', jobOpenings.length)
        console.log('📋 All items:', allItems.length)
        console.log('🔍 Selected category:', selectedCategory)
    }, [newsItems, jobOpenings, selectedCategory])
    
    const filteredItems = selectedCategory === 'all'
        ? allItems
        : allItems.filter(item => item.category === selectedCategory)

    // Fetch news data with retry logic
    const fetchNews = async (page: number = 1, isLoadMore: boolean = false, retryAttempt: number = 0) => {
        try {
            if (isLoadMore) {
                setLoadingMore(true)
            } else {
                setLoading(true)
            }
            setError(null)

            const response = await fetch(`/api/news?page=${page}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                // Add timeout for client-side requests
                signal: AbortSignal.timeout(15000) // 15 second timeout
            })
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}))
                throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
            }

            const data: NewsResponse = await response.json()
            
            if (isLoadMore) {
                setNewsItems(prev => [...prev, ...data.news])
            } else {
                setNewsItems(data.news)
            }
            
            setPagination(data.pagination)
            setRetryCount(0) // Reset retry count on success
        } catch (err) {
            console.error('Error fetching news:', err)
            
            // Retry logic for network errors
            if (retryAttempt < 2 && (err instanceof Error && (err.name === 'TimeoutError' || err.message.includes('fetch')))) {
                const delay = Math.pow(2, retryAttempt) * 1000 // Exponential backoff: 1s, 2s, 4s
                console.log(`Retrying in ${delay}ms... (attempt ${retryAttempt + 1})`)
                setRetryCount(retryAttempt + 1)
                setTimeout(() => {
                    fetchNews(page, isLoadMore, retryAttempt + 1)
                }, delay)
                return
            }
            
            if (err instanceof Error) {
                if (err.name === 'TimeoutError') {
                    setError('Request timed out - please try again')
                } else if (err.message.includes('fetch')) {
                    setError('Network error - please check your connection')
                } else {
                    setError(err.message)
                }
            } else {
                setError('Failed to fetch news')
            }
        } finally {
            setLoading(false)
            setLoadingMore(false)
        }
    }

    // Load more news
    const handleLoadMore = () => {
        const nextPage = pagination.page + 1
        fetchNews(nextPage, true)
    }

    // Fetch job openings
    const fetchJobOpenings = async () => {
        try {
            setLoadingJobs(true)
            console.log('🔍 Fetching job openings...')
            const response = await fetch('/api/job-openings?status=active&status=closing-soon&limit=50')
            const data = await response.json()
            console.log('📦 Job openings response:', data)
            
            if (data.success) {
                console.log(`✅ Found ${data.data.length} job openings`)
                // Convert to NewsItem format
                const jobItems: NewsItem[] = data.data.map((job: any) => ({
                    id: job._id,
                    title: job.title,
                    summary: job.excerpt,
                    content: job.content,
                    category: 'job-opening' as const,
                    image: job.featuredImage,
                    source: job.company,
                    date: job.publishedAt || job.createdAt,
                    readTime: '5 min read',
                    tags: job.tags || [],
                    url: job.applyUrl,
                    author: {
                        name: job.company,
                        username: job.company.toLowerCase().replace(/\s+/g, '-'),
                        profileImage: job.companyLogo
                    },
                    stats: {
                        comments: 0,
                        reactions: job.views || 0,
                        positiveReactions: job.applications || 0
                    },
                    status: job.status,
                    deadline: job.deadline,
                    daysUntilDeadline: job.daysUntilDeadline
                }))
                setJobOpenings(jobItems)
                console.log('✅ Job openings set:', jobItems.length)
            } else {
                console.error('❌ API returned error:', data.error)
            }
        } catch (error) {
            console.error('❌ Error fetching job openings:', error)
        } finally {
            setLoadingJobs(false)
        }
    }

    // Initial load
    useEffect(() => {
        fetchNews()
        fetchJobOpenings()
    }, [])

    const handleItemClick = (item: NewsItem) => {
        setSelectedItem(item)
        setViewMode('article')
    }

    const handleBack = () => {
        setViewMode('grid')
        setSelectedItem(null)
    }

    const formatDate = (date: Date | string) => {
        const now = new Date()
        const dateObj = date instanceof Date ? date : new Date(date)
        
        // Check if the date is valid
        if (isNaN(dateObj.getTime())) {
            return 'Unknown date'
        }
        
        const diffTime = Math.abs(now.getTime() - dateObj.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        if (diffDays === 1) return 'Yesterday'
        if (diffDays < 7) return `${diffDays} days ago`
        return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }

    const formatDeadline = (deadline: Date | string) => {
        const now = new Date()
        const deadlineObj = deadline instanceof Date ? deadline : new Date(deadline)
        
        // Check if the date is valid
        if (isNaN(deadlineObj.getTime())) {
            return 'Unknown deadline'
        }
        
        // Always show the formatted date for deadlines
        return deadlineObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }

    // Article View
    if (viewMode === 'article' && selectedItem) {
        return (
            <div className="w-full max-w-5xl mx-auto p-4">
                {/* Back Button */}
                <button
                    onClick={handleBack}
                    className="flex items-center gap-2 mb-8 px-4 py-3 bg-surface-light dark:bg-surface-dark rounded-xl hover:bg-background-light dark:hover:bg-background-dark transition-all duration-200 text-text_primary-light dark:text-text_primary-dark border border-border-light/30 dark:border-border-dark/30 hover:shadow-sm"
                >
                    <X size={20} className="rotate-180" />
                    <span className="font-medium">Back to News</span>
                </button>

                {/* Article Container */}
                <article className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden shadow-lg">
                    {/* Hero Image */}
                    {selectedItem.image && (
                        <div className="relative h-80 md:h-[28rem] overflow-hidden">
                            <img
                                src={selectedItem.image}
                                alt={selectedItem.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                            
                            {/* Category Badge on Image */}
                            <div className="absolute top-6 left-6">
                                <span className={`px-4 py-2 rounded-full text-sm font-bold backdrop-blur-sm ${selectedItem.category === 'news'
                                    ? 'bg-primary/90 text-black'
                                    : 'bg-accent/90 text-black'
                                    }`}>
                                    {selectedItem.category === 'news' ? '📰 Industry News' : '💼 Job Opening'}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Article Content */}
                    <div className="p-8 md:p-12">
                        {/* Article Header */}
                        <header className="mb-8">
                            {/* Title */}
                            <h1 className="text-4xl md:text-5xl font-bold text-text_primary-light dark:text-text_primary-dark mb-6 leading-tight">
                                {selectedItem.title}
                            </h1>

                            {/* Meta Information */}
                            <div className="flex flex-wrap items-center gap-6 mb-6 pb-6 border-b border-border-light/30 dark:border-border-dark/30">
                                <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                                    <Calendar size={18} />
                                    <span className="font-medium">{formatDate(selectedItem.date)}</span>
                                </div>
                                
                                <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                                    <Newspaper size={18} />
                                    <span className="font-medium">{selectedItem.source}</span>
                                </div>
                                
                                <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                                    <TrendingUp size={18} />
                                    <span className="font-medium">{selectedItem.readTime}</span>
                                </div>
                                
                                {/* Status Badge for Job Openings */}
                                {selectedItem.category === 'job-opening' && selectedItem.status && (
                                    <div className="flex items-center gap-2">
                                        <span className={`px-4 py-2 rounded-lg text-sm font-bold ${
                                            selectedItem.status === 'active' ? 'bg-green-500/20 text-green-600 dark:text-green-400' :
                                            selectedItem.status === 'closing-soon' ? 'bg-orange-500/20 text-orange-600 dark:text-orange-400' :
                                            selectedItem.status === 'expired' ? 'bg-red-500/20 text-red-600 dark:text-red-400' :
                                            'bg-gray-500/20 text-gray-600 dark:text-gray-400'
                                        }`}>
                                            {selectedItem.status === 'active' ? '✓ Active' :
                                             selectedItem.status === 'closing-soon' ? '⚠ Closing Soon' :
                                             selectedItem.status === 'expired' ? '✕ Expired' :
                                             'Draft'}
                                        </span>
                                    </div>
                                )}
                                
                                {/* Deadline for Job Openings */}
                                {selectedItem.category === 'job-opening' && selectedItem.deadline && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-lg">
                                        <Calendar size={18} className="text-accent" />
                                        <div className="flex flex-col">
                                            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">Deadline</span>
                                            <span className="font-bold text-accent">{formatDeadline(selectedItem.deadline)}</span>
                                        </div>
                                        {selectedItem.daysUntilDeadline !== undefined && selectedItem.daysUntilDeadline >= 0 && (
                                            <span className={`ml-2 px-3 py-1 rounded-full text-xs font-bold ${
                                                selectedItem.daysUntilDeadline <= 3 ? 'bg-red-500/20 text-red-600 dark:text-red-400' :
                                                selectedItem.daysUntilDeadline <= 7 ? 'bg-orange-500/20 text-orange-600 dark:text-orange-400' :
                                                'bg-green-500/20 text-green-600 dark:text-green-400'
                                            }`}>
                                                {selectedItem.daysUntilDeadline} {selectedItem.daysUntilDeadline === 1 ? 'day' : 'days'} remaining
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Author Information */}
                                {selectedItem.author && (
                                    <div className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark">
                                        <div className="flex items-center gap-2">
                                            {selectedItem.author.profileImage && (
                                                <img 
                                                    src={selectedItem.author.profileImage} 
                                                    alt={selectedItem.author.name}
                                                    className="w-6 h-6 rounded-full"
                                                />
                                            )}
                                            <span className="font-medium">by {selectedItem.author.name}</span>
                                        </div>
                                    </div>
                                )}

                                {/* Stats */}
                                {selectedItem.stats && (
                                    <div className="flex items-center gap-4 text-text_secondary-light dark:text-text_secondary-dark">
                                        <div className="flex items-center gap-1">
                                            <TrendingUp size={16} />
                                            <span className="text-sm">{selectedItem.stats.reactions} reactions</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Newspaper size={16} />
                                            <span className="text-sm">{selectedItem.stats.comments} comments</span>
                                        </div>
                                    </div>
                                )}

                                {selectedItem.url && (
                                    <a
                                        href={selectedItem.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors font-medium"
                                    >
                                        <ExternalLink size={18} />
                                        <span>Read on DEV.to</span>
                                    </a>
                                )}
                            </div>
                        </header>

                        {/* Article Content */}
                        <div className="prose prose-lg dark:prose-invert max-w-none">
                            <div className="text-lg leading-relaxed text-text_primary-light dark:text-text_primary-dark space-y-6">
                                {/* Show the full description as content */}
                                <div className="bg-surface-light dark:bg-surface-dark rounded-lg p-6 border border-border-light/30 dark:border-border-dark/30">
                                    <p className="text-text_primary-light dark:text-text_primary-dark leading-relaxed whitespace-pre-wrap">
                                        {selectedItem.content}
                                    </p>
                                </div>
                                
                                {/* If there's more structured content, show it */}
                                {selectedItem.content.split('\n\n').length > 1 && selectedItem.content.split('\n\n').map((paragraph, index) => {
                                    // Handle bold headings
                                    if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                                        return (
                                            <h3 key={index} className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mt-12 mb-6 first:mt-0">
                                                {paragraph.replace(/\*\*/g, '')}
                                            </h3>
                                        )
                                    }
                                    // Handle list items
                                    if (paragraph.startsWith('- ')) {
                                        return (
                                            <ul key={index} className="ml-6 space-y-2">
                                                <li className="text-text_primary-light dark:text-text_primary-dark list-disc">
                                                    {paragraph.substring(2).split('**').map((part, i) =>
                                                        i % 2 === 0 ? part : <strong key={i} className="font-semibold text-primary">{part}</strong>
                                                    )}
                                                </li>
                                            </ul>
                                        )
                                    }
                                    // Regular paragraphs
                                    return (
                                        <p key={index} className="text-text_primary-light dark:text-text_primary-dark leading-relaxed">
                                            {paragraph.split('**').map((part, i) =>
                                                i % 2 === 0 ? part : <strong key={i} className="font-semibold text-primary">{part}</strong>
                                            )}
                                        </p>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Article Footer */}
                        <footer className="mt-12 pt-8 border-t border-border-light/30 dark:border-border-dark/30">
                            {/* Tags */}
                            <div className="flex flex-wrap gap-3 mb-6">
                                {selectedItem.tags.map((tag) => (
                                    <span key={tag} className="px-4 py-2 bg-primary/10 text-primary text-sm rounded-full font-medium hover:bg-primary/20 transition-colors cursor-pointer">
                                        #{tag}
                                    </span>
                                ))}
                            </div>

                            {/* Share Actions */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                                        Published by {selectedItem.source}
                                    </span>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    <button className="flex items-center gap-2 px-4 py-2 bg-surface-light dark:bg-surface-dark rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors text-text_secondary-light dark:text-text_secondary-dark">
                                        <TrendingUp size={16} />
                                        <span className="text-sm">Share</span>
                                    </button>
                                    
                                    {selectedItem.url && (
                                        <a
                                            href={selectedItem.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
                                        >
                                            <ExternalLink size={16} />
                                            <span className="text-sm">Read Full Article</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        </footer>
                    </div>
                </article>
            </div>
        )
    }

    // Grid View
    return (
        <div className="w-full max-w-7xl mx-auto p-4">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-primary/10 rounded-xl">
                        <Newspaper size={24} className="text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
                            Tech Articles & Career Insights
                        </h1>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            Discover trending technology articles and career insights from the DEV Community
                        </p>
                    </div>
                </div>

                {/* Category Filter */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setSelectedCategory('all')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === 'all'
                            ? 'bg-primary text-black'
                            : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setSelectedCategory('news')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === 'news'
                            ? 'bg-primary text-black'
                            : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
                            }`}
                    >
                        <Newspaper size={16} />
                        Industry News
                    </button>
                    <button
                        onClick={() => setSelectedCategory('job-opening')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedCategory === 'job-opening'
                            ? 'bg-accent text-black'
                            : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-accent/10'
                            }`}
                    >
                        <Briefcase size={16} />
                        Job Openings
                    </button>
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <div className="flex items-center gap-3">
                        <Loader2 size={24} className="animate-spin text-primary" />
                        <span className="text-text_secondary-light dark:text-text_secondary-dark">Loading news...</span>
                    </div>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
                    <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                        <X size={20} />
                        <span className="font-medium">Error loading news</span>
                    </div>
                    <p className="text-red-600 dark:text-red-400 text-sm mt-1">{error}</p>
                    {retryCount > 0 && (
                        <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                            Retry attempt {retryCount}/2
                        </p>
                    )}
                    <button
                        onClick={() => fetchNews()}
                        className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Tiles Grid */}
            {!loading && !error && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredItems.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => handleItemClick(item)}
                                className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden hover:shadow-xl hover:border-primary/30 transition-all duration-300 cursor-pointer group"
                            >
                                {/* Image */}
                                {item.image && (
                                    <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                                        
                                        {/* Category Badge on Image */}
                                        <div className="absolute top-3 left-3 flex gap-2">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm ${item.category === 'news'
                                                ? 'bg-primary/90 text-black'
                                                : 'bg-accent/90 text-black'
                                                }`}>
                                                {item.category === 'news' ? (
                                                    <span className="flex items-center gap-1">
                                                        <Newspaper size={12} />
                                                        News
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1">
                                                        <Briefcase size={12} />
                                                        Job
                                                    </span>
                                                )}
                                            </span>
                                            
                                            {/* Status Badge for Job Openings */}
                                            {item.category === 'job-opening' && item.status && (
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm ${
                                                    item.status === 'active' ? 'bg-green-500/90 text-white' :
                                                    item.status === 'closing-soon' ? 'bg-orange-500/90 text-white' :
                                                    item.status === 'expired' ? 'bg-red-500/90 text-white' :
                                                    'bg-gray-500/90 text-white'
                                                }`}>
                                                    {item.status === 'active' ? '✓ Active' :
                                                     item.status === 'closing-soon' ? '⚠ Closing Soon' :
                                                     item.status === 'expired' ? '✕ Expired' :
                                                     'Draft'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Content */}
                                <div className="p-6">
                                    {/* Title */}
                                    <h3 className="font-bold text-text_primary-light dark:text-text_primary-dark mb-3 line-clamp-2 group-hover:text-primary transition-colors text-lg leading-tight">
                                        {item.title}
                                    </h3>

                                    {/* Summary */}
                                    <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-4 line-clamp-3 leading-relaxed">
                                        {item.summary}
                                    </p>

                                    {/* Meta Information */}
                                    <div className="space-y-3 mb-4">
                                        <div className="flex items-center justify-between text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} />
                                                <span>{formatDate(item.date)}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Newspaper size={14} />
                                                <span className="font-medium">{item.source}</span>
                                            </div>
                                        </div>
                                        
                                        {/* Deadline for Job Openings */}
                                        {item.category === 'job-opening' && item.deadline && (
                                            <div className="flex items-center gap-2 text-xs">
                                                <Calendar size={14} className="text-accent" />
                                                <span className="font-medium text-accent">
                                                    Deadline: {formatDeadline(item.deadline)}
                                                </span>
                                                {item.daysUntilDeadline !== undefined && item.daysUntilDeadline >= 0 && (
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                                        item.daysUntilDeadline <= 3 ? 'bg-red-500/20 text-red-600 dark:text-red-400' :
                                                        item.daysUntilDeadline <= 7 ? 'bg-orange-500/20 text-orange-600 dark:text-orange-400' :
                                                        'bg-green-500/20 text-green-600 dark:text-green-400'
                                                    }`}>
                                                        {item.daysUntilDeadline} {item.daysUntilDeadline === 1 ? 'day' : 'days'} remaining
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        
                                        {/* Author Information */}
                                        {item.author && (
                                            <div className="flex items-center gap-2 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                                {item.author.profileImage && (
                                                    <img 
                                                        src={item.author.profileImage} 
                                                        alt={item.author.name}
                                                        className="w-4 h-4 rounded-full"
                                                    />
                                                )}
                                                <span>by {item.author.name}</span>
                                            </div>
                                        )}
                                        
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                                <TrendingUp size={14} />
                                                <span>{item.readTime}</span>
                                            </div>
                                            
                                            {/* Stats */}
                                            {item.stats && (
                                                <div className="flex items-center gap-3 text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                                    <div className="flex items-center gap-1">
                                                        <TrendingUp size={12} />
                                                        <span>{item.stats.reactions}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Newspaper size={12} />
                                                        <span>{item.stats.comments}</span>
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {item.url && (
                                                <div className="flex items-center gap-1 text-xs text-primary">
                                                    <ExternalLink size={14} />
                                                    <span>Read more</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-2">
                                        {item.tags.slice(0, 2).map((tag) => (
                                            <span key={tag} className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
                                                #{tag}
                                            </span>
                                        ))}
                                        {item.tags.length > 2 && (
                                            <span className="px-3 py-1 bg-background-light dark:bg-background-dark text-xs rounded-full text-text_secondary-light dark:text-text_secondary-dark">
                                                +{item.tags.length - 2}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Load More Button */}
                    {pagination.hasMore && (
                        <div className="flex justify-center mt-8">
                            <button
                                onClick={handleLoadMore}
                                disabled={loadingMore}
                                className="flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                            >
                                {loadingMore ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        Loading more...
                                    </>
                                ) : (
                                    <>
                                        <TrendingUp size={20} />
                                        Load More Articles
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                    {/* No more news message */}
                    {!pagination.hasMore && newsItems.length > 0 && (
                        <div className="text-center py-8">
                            <p className="text-text_secondary-light dark:text-text_secondary-dark">
                                You've reached the end of the articles feed
                            </p>
                        </div>
                    )}
                </>
            )}

            {/* Empty State */}
            {!loading && !error && newsItems.length === 0 && (
                <div className="text-center py-12">
                    <Newspaper size={48} className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" />
                    <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                        No news available
                    </h3>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark">
                        We couldn't find any news articles at the moment.
                    </p>
                </div>
            )}

        </div>
    )
}
