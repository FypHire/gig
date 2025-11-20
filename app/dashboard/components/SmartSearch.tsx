'use client'

import React, { useState } from 'react'
import { Search, Loader2, Sparkles, Briefcase, User } from 'lucide-react'

interface SearchResult {
  _id: string
  title?: string
  name?: string
  company?: string
  excerpt?: string
  bio?: string
  searchScore: number
}

interface SearchResults {
  users?: SearchResult[]
  jobOpenings?: SearchResult[]
}

export default function SmartSearch() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SearchResults | null>(null)
  const [searchType, setSearchType] = useState<'vector' | 'hybrid'>('hybrid')

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!query.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/search/vector', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query.trim(),
          collections: ['users', 'jobOpenings'],
          searchType,
          limit: 5,
          minScore: 0.6
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setResults(data.results)
      } else {
        console.error('Search error:', data.error)
      }
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-xl">
            <Sparkles size={24} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
            AI-Powered Smart Search
          </h2>
        </div>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Search using natural language - find jobs, people, and content by meaning, not just keywords
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark" size={20} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try: 'Remote React developer with TypeScript experience'"
              className="w-full pl-12 pr-4 py-3 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-6 py-3 bg-primary text-black rounded-xl font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Search
              </>
            )}
          </button>
        </div>

        {/* Search Type Toggle */}
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={() => setSearchType('hybrid')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              searchType === 'hybrid'
                ? 'bg-primary text-black'
                : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
            }`}
          >
            Hybrid Search (Best)
          </button>
          <button
            type="button"
            onClick={() => setSearchType('vector')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              searchType === 'vector'
                ? 'bg-primary text-black'
                : 'bg-surface-light dark:bg-surface-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
            }`}
          >
            Semantic Only
          </button>
        </div>
      </form>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Job Openings */}
          {results.jobOpenings && results.jobOpenings.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Briefcase size={20} className="text-accent" />
                <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark">
                  Job Openings ({results.jobOpenings.length})
                </h3>
              </div>
              <div className="space-y-3">
                {results.jobOpenings.map((job) => (
                  <div
                    key={job._id}
                    className="p-4 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark hover:border-accent transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-bold text-text_primary-light dark:text-text_primary-dark">
                          {job.title}
                        </h4>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          {job.company}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-accent/20 text-accent rounded-full text-xs font-bold">
                          {Math.round(job.searchScore * 100)}% match
                        </span>
                      </div>
                    </div>
                    {job.excerpt && (
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark line-clamp-2">
                        {job.excerpt}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Users */}
          {results.users && results.users.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <User size={20} className="text-primary" />
                <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark">
                  People ({results.users.length})
                </h3>
              </div>
              <div className="space-y-3">
                {results.users.map((user) => (
                  <div
                    key={user._id}
                    className="p-4 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark hover:border-primary transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-bold text-text_primary-light dark:text-text_primary-dark">
                          {user.name}
                        </h4>
                      </div>
                      <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-xs font-bold">
                        {Math.round(user.searchScore * 100)}% match
                      </span>
                    </div>
                    {user.bio && (
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark line-clamp-2">
                        {user.bio}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {(!results.jobOpenings || results.jobOpenings.length === 0) &&
           (!results.users || results.users.length === 0) && (
            <div className="text-center py-12">
              <Search size={48} className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" />
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                No results found
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Try adjusting your search query or using different keywords
              </p>
            </div>
          )}
        </div>
      )}

      {/* Example Queries */}
      {!results && !loading && (
        <div className="mt-8 p-6 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark">
          <h3 className="font-bold text-text_primary-light dark:text-text_primary-dark mb-3">
            Try these example searches:
          </h3>
          <div className="space-y-2">
            {[
              'Remote React developer with TypeScript experience',
              'Senior backend engineer who loves Python',
              'Entry-level frontend position for recent graduates',
              'Full-stack developer interested in AI and machine learning',
              'Designer with UX research background'
            ].map((example) => (
              <button
                key={example}
                onClick={() => setQuery(example)}
                className="block w-full text-left px-4 py-2 text-sm text-text_secondary-light dark:text-text_secondary-dark hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors"
              >
                "{example}"
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
