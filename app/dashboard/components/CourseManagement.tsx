'use client'

import React, { useState, useEffect } from 'react'
import { Search, Plus, Edit2, Trash2, X, BookOpen, Play, ExternalLink } from 'lucide-react'

interface Course {
  _id: string
  videoId: string
  title: string
  description: string
  thumbnail: string
  platform: string
  url: string
  instructor: string
  channel?: string
  price: string
  level: string
  duration: string
  keywords: string[]
  category: string
  isActive: boolean
}

export default function CourseManagement() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [newCourse, setNewCourse] = useState({
    videoId: '',
    title: '',
    description: '',
    platform: 'YouTube',
    url: '',
    instructor: '',
    channel: '',
    level: 'All Levels',
    duration: '',
    keywords: '',
    category: 'Programming'
  })

  const categories = [
    'Programming',
    'Web Development',
    'Mobile Development',
    'Data Science',
    'Machine Learning',
    'DevOps',
    'Database',
    'Design',
    'Other'
  ]

  useEffect(() => {
    fetchCourses()
  }, [searchTerm, selectedCategory, page])

  const fetchCourses = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (selectedCategory) params.append('category', selectedCategory)
      params.append('page', page.toString())
      params.append('limit', '20')

      const response = await fetch(`/api/admin/courses?${params.toString()}`)
      const data = await response.json()

      if (data.success) {
        setCourses(data.data)
        setTotalPages(data.pagination?.pages || 1)
      }
    } catch (error) {
      console.error('Error fetching courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddCourse = async () => {
    try {
      const keywords = newCourse.keywords.split(',').map(k => k.trim().toLowerCase())
      
      const response = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newCourse, keywords })
      })

      const data = await response.json()
      if (data.success) {
        alert('Course added successfully!')
        setShowAddModal(false)
        setNewCourse({
          videoId: '', title: '', description: '', platform: 'YouTube',
          url: '', instructor: '', channel: '', level: 'All Levels',
          duration: '', keywords: '', category: 'Programming'
        })
        fetchCourses()
      } else {
        alert(data.error || 'Failed to add course')
      }
    } catch (error) {
      console.error('Error adding course:', error)
      alert('Failed to add course')
    }
  }

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return

    try {
      const response = await fetch(`/api/admin/courses/${id}`, { method: 'DELETE' })
      const data = await response.json()
      
      if (data.success) {
        alert('Course deleted successfully!')
        fetchCourses()
      } else {
        alert(data.error || 'Failed to delete course')
      }
    } catch (error) {
      console.error('Error deleting course:', error)
      alert('Failed to delete course')
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
          Course Database
        </h2>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Manage curated courses for the platform
        </p>
      </div>

      {/* Filters */}
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 mb-6 border border-border-light dark:border-border-dark">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark" size={20} />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="mt-4 flex justify-between items-center">
          <button
            onClick={() => { setSearchTerm(''); setSelectedCategory(''); setPage(1); }}
            className="text-sm text-primary hover:underline"
          >
            Clear Filters
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
          >
            <Plus size={20} />
            Add Course
          </button>
        </div>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen size={48} className="mx-auto text-text_secondary-light dark:text-text_secondary-dark mb-4" />
          <p className="text-text_secondary-light dark:text-text_secondary-dark">No courses found</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {courses.map((course) => (
              <div
                key={course._id}
                className="bg-surface-light dark:bg-surface-dark rounded-xl overflow-hidden border border-border-light dark:border-border-dark"
              >
                <img src={course.thumbnail} alt={course.title} className="w-full h-40 object-cover" />
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark text-sm line-clamp-2 flex-1">
                      {course.title}
                    </h3>
                  </div>
                  <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">
                    {course.instructor} • {course.platform}
                  </p>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">{course.category}</span>
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-text_secondary-light dark:text-text_secondary-dark rounded text-xs">{course.level}</span>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg hover:bg-primary/10 transition-colors text-xs"
                    >
                      <ExternalLink size={14} />
                      View
                    </a>
                    <button
                      onClick={() => handleDeleteCourse(course._id)}
                      className="px-3 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Add Course Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 max-w-2xl w-full border border-border-light dark:border-border-dark my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">Add New Course</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
              <input
                type="text"
                placeholder="Video ID (e.g., PkZNo7MFNFg)"
                value={newCourse.videoId}
                onChange={(e) => setNewCourse({ ...newCourse, videoId: e.target.value })}
                className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <input
                type="text"
                placeholder="Title"
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <textarea
                placeholder="Description"
                value={newCourse.description}
                onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Instructor"
                  value={newCourse.instructor}
                  onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
                <input
                  type="text"
                  placeholder="Duration (e.g., 4h 30m)"
                  value={newCourse.duration}
                  onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <select
                  value={newCourse.category}
                  onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <select
                  value={newCourse.level}
                  onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                  className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="All Levels">All Levels</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Keywords (comma separated: javascript, js, web)"
                value={newCourse.keywords}
                onChange={(e) => setNewCourse({ ...newCourse, keywords: e.target.value })}
                className="w-full px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark"
              />
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg hover:bg-border-light/20 dark:hover:bg-border-dark/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCourse}
                className="flex-1 px-4 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
              >
                Add Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
