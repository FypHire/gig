'use client'

import React, { useState, useEffect } from 'react'
import { Search, BookOpen, Star, Clock, TrendingUp, Sparkles, Bookmark, ExternalLink, Filter, Youtube, Globe, Map, Plus, AlertTriangle, RefreshCw, Trash2, X } from 'lucide-react'
import { courseService, Course, CourseRecommendation } from '@/app/services/courseService'
import { useUserStore as useUser } from '@/app/stores/userStore'
import AIRoadmapChat from './AIRoadmapChat'
import RoadmapViewer from './RoadmapViewer'

const MAX_CALLS_PER_WEEK = 3

export default function CoursesTab() {
  const { user } = useUser()
  const [searchQuery, setSearchQuery] = useState('')
  const [courses, setCourses] = useState<Course[]>([])
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [recommendationsLoading, setRecommendationsLoading] = useState(false)
  const [selectedPlatform, setSelectedPlatform] = useState('all')
  const [selectedLevel, setSelectedLevel] = useState('')
  const [activeTab, setActiveTab] = useState<'search' | 'recommended' | 'roadmaps'>('recommended')
  const [showRoadmapChat, setShowRoadmapChat] = useState(false)
  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string | null>(null)
  const [userRoadmaps, setUserRoadmaps] = useState<any[]>([])
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [rateLimitError, setRateLimitError] = useState(false)

  // Load stored recommendations from DB on tab switch
  useEffect(() => {
    if (user && activeTab === 'recommended') {
      loadStoredRecommendations()
    }
  }, [user, activeTab])

  // Load user roadmaps
  useEffect(() => {
    if (user && activeTab === 'roadmaps') {
      loadUserRoadmaps()
    }
  }, [user, activeTab])

  const loadUserRoadmaps = async () => {
    if (!user) return

    try {
      const response = await fetch(`/api/roadmap/user/${user._id}`)
      const data = await response.json()
      if (data.success) {
        setUserRoadmaps(data.data)
      }
    } catch (error) {
      console.error('Error loading roadmaps:', error)
    }
  }

  const handleRoadmapCreated = (roadmapId: string) => {
    setShowRoadmapChat(false)
    setSelectedRoadmapId(roadmapId)
    loadUserRoadmaps()
  }

  const loadStoredRecommendations = async () => {
    if (!user) return
    try {
      const response = await courseService.getStoredRecommendations(user._id)
      if (response.success && response.data.recommendations.length > 0) {
        setRecommendations(response.data.recommendations)
      }
    } catch (error) {
      console.error('Error loading stored recommendations:', error)
    }
  }

  const loadRecommendations = async () => {
    if (!user) return

    setRecommendationsLoading(true)
    setRateLimitError(false)
    try {
      const response = await courseService.getRecommendations(user._id, user.skills)
      if (response.success) {
        setRecommendations(response.data.recommendations)
      } else if (response.rateLimited) {
        setRateLimitError(true)
      }
    } catch (error) {
      console.error('Error loading recommendations:', error)
    } finally {
      setRecommendationsLoading(false)
    }
  }

  const handleDeleteRecommendation = async (recId: string) => {
    if (!user) return
    setDeletingId(recId)
    try {
      const response = await courseService.deleteRecommendation(recId, user._id)
      if (response.success) {
        setRecommendations(prev => prev.filter((r: any) => r._id !== recId))
      }
    } catch (error) {
      console.error('Error deleting recommendation:', error)
    } finally {
      setDeletingId(null)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setLoading(true)
    try {
      const response = await courseService.searchCourses({
        query: searchQuery,
        platform: selectedPlatform !== 'all' ? selectedPlatform : undefined,
        level: selectedLevel || undefined,
        limit: 20
      })

      if (response.success) {
        setCourses(response.data)
      }
    } catch (error) {
      console.error('Error searching courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const searchCoursesForRecommendation = async (topic: string) => {
    setSearchQuery(topic)
    setActiveTab('search')
    setLoading(true)

    try {
      const response = await courseService.searchCourses({
        query: topic,
        limit: 20
      })

      if (response.success) {
        setCourses(response.data)
      }
    } catch (error) {
      console.error('Error searching courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'youtube':
        return <Youtube size={16} className="text-red-500" />
      case 'freecodecamp':
        return <BookOpen size={16} className="text-green-600" />
      case 'github':
        return <Globe size={16} className="text-gray-700 dark:text-gray-300" />
      case 'mit ocw':
        return <BookOpen size={16} className="text-red-600" />
      default:
        return <BookOpen size={16} className="text-primary" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'low':
        return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-primary/10 rounded-xl">
            <BookOpen className="text-primary" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
              Courses & Learning
            </h1>
            <p className="text-text_secondary-light dark:text-text_secondary-dark">
              Discover courses to advance your career
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 bg-surface-light dark:bg-surface-dark p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveTab('recommended')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${activeTab === 'recommended'
              ? 'bg-primary text-black'
              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
              }`}
          >
            <Sparkles size={18} />
            AI Recommended
          </button>
          <button
            onClick={() => setActiveTab('roadmaps')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${activeTab === 'roadmaps'
              ? 'bg-primary text-black'
              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
              }`}
          >
            <Map size={18} />
            My Roadmaps
          </button>
          <button
            onClick={() => setActiveTab('search')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${activeTab === 'search'
              ? 'bg-primary text-black'
              : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark'
              }`}
          >
            <Search size={18} />
            Search Courses
          </button>
        </div>
      </div>

      {/* My Roadmaps Tab */}
      {activeTab === 'roadmaps' && (
        <div className="space-y-6">
          {showRoadmapChat ? (
            <AIRoadmapChat onRoadmapCreated={handleRoadmapCreated} />
          ) : selectedRoadmapId ? (
            <div>
              <button
                onClick={() => setSelectedRoadmapId(null)}
                className="mb-4 text-primary hover:underline"
              >
                ← Back to My Roadmaps
              </button>
              <RoadmapViewer
                roadmapId={selectedRoadmapId}
                onDelete={() => {
                  setSelectedRoadmapId(null)
                  loadUserRoadmaps()
                }}
              />
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
                  Your Learning Roadmaps
                </h3>
                <button
                  onClick={() => setShowRoadmapChat(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
                >
                  <Plus size={20} />
                  Create New Roadmap
                </button>
              </div>

              {userRoadmaps.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userRoadmaps.map((roadmap) => (
                    <div
                      key={roadmap._id}
                      onClick={() => setSelectedRoadmapId(roadmap._id)}
                      className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light dark:border-border-dark hover:border-primary/50 transition-all cursor-pointer"
                    >
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                        {roadmap.title}
                      </h4>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-4">
                        {roadmap.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                          {roadmap.levels?.length || 0} levels
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-background-light dark:bg-background-dark rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full"
                              style={{ width: `${roadmap.overallProgress || 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-primary">
                            {roadmap.overallProgress || 0}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Map size={48} className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" />
                  <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                    No roadmaps yet
                  </h3>
                  <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
                    Create your first AI-powered learning roadmap
                  </p>
                  <button
                    onClick={() => setShowRoadmapChat(true)}
                    className="px-6 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* AI Recommendations Tab */}
      {activeTab === 'recommended' && (
        <div className="space-y-6">
          {/* User Skills Summary */}
          {user?.skills && user.skills.length > 0 && (
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 dark:from-primary/5 dark:to-accent/5 rounded-xl p-6 border border-primary/20">
              <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark mb-3 flex items-center gap-2">
                <TrendingUp size={20} className="text-primary" />
                Based on Your Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {user.skills.slice(0, 10).map((skill: string, index: number) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
                {user.skills.length > 10 && (
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-text_secondary-light dark:text-text_secondary-dark rounded-full text-sm">
                    +{user.skills.length - 10} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Generate Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-surface-light dark:bg-surface-dark rounded-xl p-4 border border-border-light dark:border-border-dark">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Sparkles size={20} className="text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-text_primary-light dark:text-text_primary-dark">
                  AI Course Recommendations
                </h4>
                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-0.5">
                  Generate personalized recommendations based on your skills
                </p>
              </div>
            </div>
            <button
              onClick={loadRecommendations}
              disabled={recommendationsLoading}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-primary/20"
            >
              {recommendationsLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <RefreshCw size={16} />
                  {recommendations.length > 0 ? 'Refresh' : 'Generate'} Recommendations
                </>
              )}
            </button>
          </div>

          {/* Rate Limit Warning */}
          {rateLimitError && (
            <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/30 rounded-xl">
              <AlertTriangle size={20} className="text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                  Weekly limit reached ({MAX_CALLS_PER_WEEK} generations per week)
                </p>
                <p className="text-xs text-yellow-700 dark:text-yellow-400/80">
                  You can still view and manage your existing recommendations below.
                </p>
              </div>
              <button onClick={() => setRateLimitError(false)} className="text-yellow-600 dark:text-yellow-400 hover:opacity-70">
                <X size={16} />
              </button>
            </div>
          )}

          {/* Recommendations */}
          {recommendationsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <span className="ml-3 text-text_secondary-light dark:text-text_secondary-dark">
                Analyzing your profile...
              </span>
            </div>
          ) : recommendations.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {recommendations.map((rec: any) => (
                <div
                  key={rec._id || rec.topic}
                  className={`bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light dark:border-border-dark hover:border-primary/50 transition-all ${deletingId === rec._id ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
                          {rec.topic}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(rec.priority)}`}>
                          {rec.priority} Priority
                        </span>
                      </div>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-3">
                        {rec.reason}
                      </p>
                    </div>
                    {rec._id && (
                      <button
                        onClick={() => handleDeleteRecommendation(rec._id)}
                        className="ml-3 p-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                        title="Remove this recommendation"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-4 mb-4 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                    <div className="flex items-center gap-1">
                      <TrendingUp size={16} />
                      <span>{rec.level}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={16} />
                      <span>{rec.duration}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {rec.skills.map((skill: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-accent/10 text-accent rounded text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => searchCoursesForRecommendation(rec.topic)}
                    className="w-full px-4 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                  >
                    <Search size={16} />
                    Find Courses
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Sparkles size={48} className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" />
              <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                No recommendations yet
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
                Click the button above to generate AI-powered course recommendations based on your skills
              </p>
            </div>
          )}
        </div>
      )}

      {/* Search Tab */}
      {activeTab === 'search' && (
        <div className="space-y-6">
          {/* Search Bar */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light dark:border-border-dark">
            <div className="flex gap-4 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search for courses (e.g., React, Python, Machine Learning)"
                  className="w-full pl-10 pr-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading || !searchQuery.trim()}
                className="px-6 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Search size={20} />
                Search
              </button>
            </div>

            {/* Filters */}
            <div className="flex gap-4">
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="px-4 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="all">All Platforms</option>
                <option value="youtube">YouTube</option>
                <option value="freecodecamp">FreeCodeCamp</option>
                <option value="github">GitHub</option>
                <option value="mit">MIT OpenCourseWare</option>
              </select>

              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="px-4 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              >
                <option value="">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Search Results */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <span className="ml-3 text-text_secondary-light dark:text-text_secondary-dark">
                Searching courses...
              </span>
            </div>
          ) : courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="bg-surface-light dark:bg-surface-dark rounded-xl overflow-hidden border border-border-light dark:border-border-dark hover:border-primary/50 transition-all group"
                >
                  <div className="relative">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-black/70 rounded text-white text-xs">
                      {getPlatformIcon(course.platform)}
                      <span>{course.platform}</span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-3 line-clamp-2">
                      {course.description}
                    </p>

                    <div className="flex items-center justify-between text-xs text-text_secondary-light dark:text-text_secondary-dark mb-3">
                      <span>{course.instructor}</span>
                      {course.rating && (
                        <div className="flex items-center gap-1">
                          <Star size={12} className="text-yellow-500 fill-yellow-500" />
                          <span>{course.rating}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-primary">{course.price}</span>
                      <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">{course.level}</span>
                    </div>

                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full px-4 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                    >
                      <ExternalLink size={16} />
                      View Course
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : searchQuery ? (
            <div className="text-center py-12">
              <BookOpen size={48} className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" />
              <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                No courses found
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Try a different search term or platform
              </p>
            </div>
          ) : (
            <div className="text-center py-12">
              <Search size={48} className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" />
              <h3 className="text-lg font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Search for courses
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark">
                Enter a topic to find free courses from YouTube, FreeCodeCamp, GitHub, and MIT
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
