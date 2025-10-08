'use client'

import React, { useState, useEffect, useRef } from 'react'
import JobCard from './JobCard'
import JobModal from './JobModal'

// Mock data for demonstration
const mockJobs = [
  {
    id: '1',
    title: 'Senior React Developer',
    company: 'TechCorp',
    type: 'Full-time',
    location: 'Remote',
    shortDescription: 'We\'re looking for a passionate React developer to join our growing team. You\'ll work on cutting-edge projects and collaborate with talented engineers to build the future of web applications.',
    skillsRequired: ['React', 'TypeScript', 'Node.js', 'GraphQL'],
    salary: 120000,
    hashtags: ['#react', '#remote', '#senior'],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    matchPercentage: 95
  },
  {
    id: '2',
    title: 'Product Designer',
    company: 'DesignLab',
    type: 'Full-time',
    location: 'San Francisco, CA',
    shortDescription: 'Join our design team to create beautiful, user-centered experiences. We\'re building the next generation of design tools and need someone who thinks outside the box.',
    skillsRequired: ['Figma', 'Sketch', 'Prototyping', 'User Research'],
    salary: 110000,
    hashtags: ['#design', '#ux', '#product'],
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    matchPercentage: 87
  },
  {
    id: '3',
    title: 'Frontend Intern',
    company: 'StartupXYZ',
    type: 'Internship',
    location: 'Remote',
    shortDescription: 'Amazing opportunity for a frontend intern to work on cutting-edge projects. Perfect for students or recent graduates looking to gain real-world experience.',
    skillsRequired: ['JavaScript', 'CSS', 'HTML', 'React'],
    salary: 50000,
    hashtags: ['#internship', '#frontend', '#startup'],
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    matchPercentage: 78
  },
  {
    id: '4',
    title: 'DevOps Engineer',
    company: 'CloudTech',
    type: 'Contract',
    location: 'Austin, TX',
    shortDescription: 'Help us scale our infrastructure to support millions of users. You\'ll work with cutting-edge cloud technologies and automation tools.',
    skillsRequired: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Python'],
    salary: 130000,
    hashtags: ['#devops', '#cloud', '#contract'],
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    matchPercentage: 92
  },
  {
    id: '5',
    title: 'Full Stack Engineer',
    company: 'DevStudio',
    type: 'Part-time',
    location: 'New York, NY',
    shortDescription: 'Join our team to build amazing web applications using modern technologies. Flexible hours and great work-life balance.',
    skillsRequired: ['React', 'Node.js', 'MongoDB', 'AWS'],
    salary: 85000,
    hashtags: ['#fullstack', '#parttime', '#react'],
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    matchPercentage: 88
  },
  {
    id: '6',
    title: 'Mobile App Developer',
    company: 'AppCo',
    type: 'Full-time',
    location: 'Remote',
    shortDescription: 'Build the next generation of mobile experiences. We\'re looking for someone passionate about creating smooth, intuitive mobile applications.',
    skillsRequired: ['React Native', 'Swift', 'Kotlin', 'Firebase'],
    salary: 115000,
    hashtags: ['#mobile', '#reactnative', '#remote'],
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18 hours ago
    matchPercentage: 83
  }
]

export default function JobFeed() {
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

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

  const clearSearch = () => {
    setSearchQuery('')
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-border-light/50 dark:border-border-dark/50 p-4 mb-1">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark">
            Job Feed
          </h2>
          <div className="flex items-center gap-3">
            <div className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
              {filteredJobs.length} opportunities
            </div>
            <button className="p-1.5 rounded-full hover:bg-background-light dark:hover:bg-background-dark transition-colors duration-200">
              <span className="text-sm">🔄</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <div className={`relative flex items-center transition-all duration-200 ${
            isSearchFocused 
              ? 'ring-2 ring-primary/20 border-primary/30' 
              : 'border-border-light dark:border-border-dark'
          } border rounded-xl bg-background-light dark:bg-background-dark`}>
            <div className="flex items-center pl-4 pr-2">
              <span className="text-text-secondary-light dark:text-text-secondary-dark text-lg">🔍</span>
            </div>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search jobs, companies, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              className="flex-1 py-3 pr-2 bg-transparent text-text-primary-light dark:text-text-primary-dark placeholder:text-text-secondary-light dark:placeholder:text-text-secondary-dark focus:outline-none text-sm"
            />
            {!isSearchFocused && !searchQuery && (
              <div className="hidden sm:flex items-center mr-3">
                <kbd className="px-2 py-1 text-xs text-text-secondary-light dark:text-text-secondary-dark bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded">
                  ⌘K
                </kbd>
              </div>
            )}
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="mr-3 p-1 rounded-full hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200"
              >
                <span className="text-text-secondary-light dark:text-text-secondary-dark text-sm">✕</span>
              </button>
            )}
          </div>
          
          {/* Search Suggestions */}
          {isSearchFocused && !searchQuery && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl shadow-lg p-3 z-20">
              <div className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-2">Popular searches:</div>
              <div className="flex flex-wrap gap-2">
                {['React', 'Remote', 'Senior', 'Frontend', 'Full-time', 'Design'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setSearchQuery(suggestion)}
                    className="px-2 py-1 text-xs bg-background-light dark:bg-background-dark text-text-secondary-light dark:text-text-secondary-dark hover:text-primary hover:bg-primary/5 rounded-md transition-colors duration-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Filters */}
        <div className="flex gap-1">
          {[
            { key: 'all', label: 'All', icon: '📋' },
            { key: 'high-match', label: 'Top Match', icon: '⭐' },
            { key: 'remote', label: 'Remote', icon: '🌍' }
          ].map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                filter === key 
                  ? 'bg-primary/10 text-primary border border-primary/20' 
                  : 'text-text-secondary-light dark:text-text-secondary-dark hover:bg-background-light dark:hover:bg-background-dark hover:text-text-primary-light dark:hover:text-text-primary-dark'
              }`}
            >
              <span className="text-xs">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {/* Search Results Info */}
        {searchQuery && (
          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
              {filteredJobs.length > 0 
                ? `Found ${filteredJobs.length} result${filteredJobs.length !== 1 ? 's' : ''} for "${searchQuery}"`
                : `No results found for "${searchQuery}"`
              }
            </div>
            {filteredJobs.length === 0 && (
              <button
                onClick={clearSearch}
                className="text-xs text-primary hover:text-primary-hover transition-colors duration-200"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Twitter-style Feed */}
      {filteredJobs.length > 0 ? (
        <div className="divide-y divide-border-light/30 dark:divide-border-dark/30">
          {filteredJobs.map((job, index) => (
            <div
              key={job.id}
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <JobCard
                job={job}
                onClick={() => setSelectedJob(job)}
                isFirst={index === 0}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark mb-2">
            No jobs found
          </h3>
          <p className="text-text-secondary-light dark:text-text-secondary-dark mb-4 max-w-md mx-auto">
            {searchQuery 
              ? `We couldn't find any jobs matching "${searchQuery}". Try adjusting your search terms or filters.`
              : "No jobs match your current filters. Try adjusting your criteria."
            }
          </p>
          <div className="flex gap-2 justify-center">
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="btn-secondary text-sm"
              >
                Clear search
              </button>
            )}
            <button
              onClick={() => {
                setFilter('all')
                setSearchQuery('')
              }}
              className="btn-primary text-sm"
            >
              Show all jobs
            </button>
          </div>
        </div>
      )}

      {/* Load More */}
      <div className="p-4 text-center">
        <button className="text-sm text-text-secondary-light dark:text-text-secondary-dark hover:text-primary transition-colors duration-200">
          Load more opportunities
        </button>
      </div>

      {/* Job Modal */}
      {selectedJob && (
        <JobModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  )
}
