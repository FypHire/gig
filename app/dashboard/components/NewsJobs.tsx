'use client'

import React, { useState } from 'react'
import { Newspaper, Briefcase, X, Calendar, ExternalLink, TrendingUp } from 'lucide-react'

interface NewsItem {
    id: string
    title: string
    summary: string
    content: string
    category: 'news' | 'job-opening'
    image?: string
    source: string
    date: Date
    readTime: string
    tags: string[]
    url?: string
}

// News data will be loaded from API
const newsItems: NewsItem[] = []

export default function NewsJobs() {
    const [selectedCategory, setSelectedCategory] = useState<'all' | 'news' | 'job-opening'>('all')
    const [selectedItem, setSelectedItem] = useState<NewsItem | null>(null)
    const [viewMode, setViewMode] = useState<'grid' | 'article'>('grid')

    const filteredItems = selectedCategory === 'all'
        ? newsItems
        : newsItems.filter(item => item.category === selectedCategory)

    const handleItemClick = (item: NewsItem) => {
        setSelectedItem(item)
        setViewMode('article')
    }

    const handleBack = () => {
        setViewMode('grid')
        setSelectedItem(null)
    }

    const formatDate = (date: Date) => {
        const now = new Date()
        const diffTime = Math.abs(now.getTime() - date.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        if (diffDays === 1) return 'Yesterday'
        if (diffDays < 7) return `${diffDays} days ago`
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }

    // Article View
    if (viewMode === 'article' && selectedItem) {
        return (
            <div className="w-full max-w-4xl mx-auto p-4">
                {/* Back Button */}
                <button
                    onClick={handleBack}
                    className="flex items-center gap-2 mb-6 px-4 py-2 bg-surface-light dark:bg-surface-dark rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors text-text_primary-light dark:text-text_primary-dark"
                >
                    <X size={20} className="rotate-180" />
                    Back to News
                </button>

                {/* Article Header */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden">
                    {/* Image */}
                    {selectedItem.image && (
                        <div className="h-64 md:h-96 overflow-hidden">
                            <img
                                src={selectedItem.image}
                                alt={selectedItem.title}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    {/* Content */}
                    <div className="p-6 md:p-8">
                        {/* Category Badge */}
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${selectedItem.category === 'news'
                                ? 'bg-primary/10 text-primary'
                                : 'bg-accent/10 text-accent'
                                }`}>
                                {selectedItem.category === 'news' ? '📰 Industry News' : '💼 Job Opening'}
                            </span>
                            <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                                {selectedItem.readTime}
                            </span>
                        </div>

                        {/* Title */}
                        <h1 className="text-3xl md:text-4xl font-bold text-text_primary-light dark:text-text_primary-dark mb-4">
                            {selectedItem.title}
                        </h1>

                        {/* Meta */}
                        <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b border-border-light/50 dark:border-border-dark/50 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            <span className="flex items-center gap-1">
                                <Calendar size={16} />
                                {formatDate(selectedItem.date)}
                            </span>
                            <span>•</span>
                            <span className="font-medium">{selectedItem.source}</span>
                            {selectedItem.url && (
                                <>
                                    <span>•</span>
                                    <a
                                        href={selectedItem.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1 text-primary hover:underline"
                                    >
                                        <ExternalLink size={16} />
                                        Visit Source
                                    </a>
                                </>
                            )}
                        </div>

                        {/* Article Content */}
                        <div className="prose prose-lg dark:prose-invert max-w-none">
                            {selectedItem.content.split('\n\n').map((paragraph, index) => {
                                // Handle bold headings
                                if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                                    return (
                                        <h3 key={index} className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mt-8 mb-4">
                                            {paragraph.replace(/\*\*/g, '')}
                                        </h3>
                                    )
                                }
                                // Handle list items
                                if (paragraph.startsWith('- ')) {
                                    return (
                                        <li key={index} className="text-text_primary-light dark:text-text_primary-dark ml-6 mb-2 list-disc">
                                            {paragraph.substring(2).split('**').map((part, i) =>
                                                i % 2 === 0 ? part : <strong key={i} className="font-semibold">{part}</strong>
                                            )}
                                        </li>
                                    )
                                }
                                // Regular paragraphs
                                return (
                                    <p key={index} className="text-text_primary-light dark:text-text_primary-dark mb-4 leading-relaxed text-base">
                                        {paragraph.split('**').map((part, i) =>
                                            i % 2 === 0 ? part : <strong key={i} className="font-semibold">{part}</strong>
                                        )}
                                    </p>
                                )
                            })}
                        </div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-border-light/50 dark:border-border-dark/50">
                            {selectedItem.tags.map((tag) => (
                                <span key={tag} className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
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
                            News & Job Openings
                        </h1>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            Stay updated with industry news and latest job opportunities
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

            {/* Tiles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map((item) => (
                    <div
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light/50 dark:border-border-dark/50 overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all duration-200 cursor-pointer group"
                    >
                        {/* Image */}
                        {item.image && (
                            <div className="h-40 overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                        )}

                        {/* Content */}
                        <div className="p-4">
                            {/* Category Badge */}
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${item.category === 'news'
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-accent/10 text-accent'
                                    }`}>
                                    {item.category === 'news' ? (
                                        <span className="flex items-center gap-1">
                                            <Newspaper size={12} />
                                            News
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1">
                                            <Briefcase size={12} />
                                            Job Opening
                                        </span>
                                    )}
                                </span>
                                <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                    {item.readTime}
                                </span>
                            </div>

                            {/* Title */}
                            <h3 className="font-bold text-text_primary-light dark:text-text_primary-dark mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                                {item.title}
                            </h3>

                            {/* Summary */}
                            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-3 line-clamp-2">
                                {item.summary}
                            </p>

                            {/* Meta */}
                            <div className="flex items-center justify-between text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                <span className="flex items-center gap-1">
                                    <Calendar size={12} />
                                    {formatDate(item.date)}
                                </span>
                                <span className="font-medium">{item.source}</span>
                            </div>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-1 mt-3">
                                {item.tags.slice(0, 3).map((tag) => (
                                    <span key={tag} className="px-2 py-0.5 bg-background-light dark:bg-background-dark text-xs rounded">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    )
}
