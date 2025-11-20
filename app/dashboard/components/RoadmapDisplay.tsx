'use client'

import React, { useState, useEffect } from 'react'
import { CheckCircle, Circle, ExternalLink, Award, Lock, Play, Loader2, Trash2, BookOpen, Target, Lightbulb, Code, MessageSquare, ChevronDown, ChevronUp, FileText } from 'lucide-react'
import QuizModal from './QuizModal'

interface Course {
  id: string
  title: string
  description: string
  thumbnail: string
  platform: string
  url: string
  instructor: string
  duration: string
  completed: boolean
}

interface Level {
  title: string
  description: string
  keyConcepts?: string[]
  learningObjectives?: string[]
  resources?: {
    articles: Array<{ title: string; url: string; description: string }>
    documentation: Array<{ title: string; url: string; description: string }>
    tutorials: Array<{ title: string; url: string; description: string }>
  }
  practiceProjects?: Array<{ title: string; description: string; difficulty: string }>
  interviewQuestions?: Array<{ question: string; answer: string }>
  courses: Course[]
  completed: boolean
  quizTaken: boolean
  quizScore: number | null
  order: number
}

interface Roadmap {
  _id: string
  title: string
  goal: string
  description: string
  levels: Level[]
  currentLevel: number
  overallProgress: number
  status: string
}

interface RoadmapDisplayProps {
  roadmapId: string
  onDelete?: () => void
}

export default function RoadmapDisplay({ roadmapId, onDelete }: RoadmapDisplayProps) {
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [showQuiz, setShowQuiz] = useState(false)
  const [quizLevelIndex, setQuizLevelIndex] = useState<number | null>(null)
  const [updateKey, setUpdateKey] = useState(0)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({})

  const toggleSection = (levelIndex: number, section: string) => {
    const key = `${levelIndex}-${section}`
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }))
  }

  useEffect(() => {
    fetchRoadmap()
  }, [roadmapId])

  const fetchRoadmap = async () => {
    try {
      const response = await fetch(`/api/roadmap/${roadmapId}`)
      const data = await response.json()
      if (data.success) {
        setRoadmap(data.data)
      }
    } catch (error) {
      console.error('Error fetching roadmap:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCourseToggle = async (levelIndex: number, courseId: string, completed: boolean) => {
    if (updating) {
      console.log('⏸️ [PROGRESS] Already updating, ignoring click')
      return
    }
    
    console.log('🔄 [PROGRESS] Toggling course:', { levelIndex, courseId, completed })
    setUpdating(true)
    
    try {
      const response = await fetch(`/api/roadmap/${roadmapId}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ levelIndex, courseId, completed })
      })

      console.log('📊 [PROGRESS] Response status:', response.status)
      const data = await response.json()
      console.log('📦 [PROGRESS] Response data:', data)
      
      if (data.success) {
        console.log('✅ [PROGRESS] Update successful, refetching roadmap')
        
        // Simply refetch the entire roadmap to ensure consistency
        await fetchRoadmap()
        
        // Show quiz if level is completed
        if (data.shouldShowQuiz) {
          console.log('🎯 [PROGRESS] Level completed! Showing quiz')
          setQuizLevelIndex(levelIndex)
          setShowQuiz(true)
        }
      } else {
        console.error('❌ [PROGRESS] Update failed:', data.error)
      }
    } catch (error) {
      console.error('💥 [PROGRESS] Error updating progress:', error)
    } finally {
      setUpdating(false)
    }
  }

  const handleQuizComplete = () => {
    setShowQuiz(false)
    setQuizLevelIndex(null)
    fetchRoadmap()
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      const response = await fetch(`/api/roadmap/${roadmapId}`, {
        method: 'DELETE'
      })

      const data = await response.json()
      
      if (data.success) {
        console.log('✅ Roadmap deleted successfully')
        onDelete?.()
      } else {
        console.error('❌ Failed to delete roadmap:', data.error)
        alert('Failed to delete roadmap. Please try again.')
      }
    } catch (error) {
      console.error('💥 Error deleting roadmap:', error)
      alert('An error occurred while deleting the roadmap.')
    } finally {
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    )
  }

  if (!roadmap) {
    return (
      <div className="text-center py-12">
        <p className="text-text_secondary-light dark:text-text_secondary-dark">
          Roadmap not found
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-6 border border-primary/20">
        <div className="flex items-start justify-between mb-2">
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
            {roadmap.title}
          </h2>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Delete Roadmap"
          >
            <Trash2 size={20} />
          </button>
        </div>
        <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
          {roadmap.description}
        </p>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">
                Overall Progress
              </span>
              <span className="text-sm font-bold text-primary">
                {roadmap.overallProgress}%
              </span>
            </div>
            <div className="w-full bg-background-light dark:bg-background-dark rounded-full h-3">
              <div
                className="bg-primary h-3 rounded-full transition-all duration-500"
                style={{ width: `${roadmap.overallProgress}%` }}
              />
            </div>
          </div>
          {roadmap.status === 'completed' && (
            <Award className="text-primary" size={32} />
          )}
        </div>
      </div>

      {/* Levels */}
      <div className="space-y-4">
        {roadmap.levels.map((level, levelIndex) => {
          const isLocked = levelIndex > roadmap.currentLevel
          const isCurrent = levelIndex === roadmap.currentLevel

          return (
            <div
              key={`level-${levelIndex}`}
              className={`bg-surface-light dark:bg-surface-dark rounded-xl border-2 transition-all ${
                isCurrent
                  ? 'border-primary shadow-lg'
                  : level.completed
                  ? 'border-green-500/50'
                  : isLocked
                  ? 'border-border-light dark:border-border-dark opacity-60'
                  : 'border-border-light dark:border-border-dark'
              }`}
            >
              {/* Level Header */}
              <div className="p-4 border-b border-border-light dark:border-border-dark">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      level.completed
                        ? 'bg-green-500/20 text-green-600'
                        : isCurrent
                        ? 'bg-primary/20 text-primary'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                    }`}>
                      {level.completed ? (
                        <CheckCircle size={20} />
                      ) : isLocked ? (
                        <Lock size={20} />
                      ) : (
                        <span className="font-bold">{levelIndex + 1}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark mb-1">
                        {level.title}
                      </h3>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        {level.description}
                      </p>
                      {level.quizTaken && (
                        <div className="mt-2 flex items-center gap-2">
                          <Award size={16} className="text-primary" />
                          <span className="text-sm font-medium text-primary">
                            Quiz Score: {level.quizScore}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Learning Content */}
              {!isLocked && (
                <div className="p-4 space-y-4">
                  {/* Key Concepts */}
                  {level.keyConcepts && level.keyConcepts.length > 0 && (
                    <div className="bg-background-light dark:bg-background-dark rounded-lg p-4">
                      <button
                        onClick={() => toggleSection(levelIndex, 'concepts')}
                        className="flex items-center justify-between w-full mb-2"
                      >
                        <div className="flex items-center gap-2">
                          <Lightbulb className="text-primary" size={20} />
                          <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                            Key Concepts
                          </h4>
                        </div>
                        {expandedSections[`${levelIndex}-concepts`] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections[`${levelIndex}-concepts`] && (
                        <ul className="space-y-2 mt-2">
                          {level.keyConcepts.map((concept, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                              <CheckCircle className="text-primary flex-shrink-0 mt-0.5" size={16} />
                              <span>{concept}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* Learning Objectives */}
                  {level.learningObjectives && level.learningObjectives.length > 0 && (
                    <div className="bg-background-light dark:bg-background-dark rounded-lg p-4">
                      <button
                        onClick={() => toggleSection(levelIndex, 'objectives')}
                        className="flex items-center justify-between w-full mb-2"
                      >
                        <div className="flex items-center gap-2">
                          <Target className="text-accent" size={20} />
                          <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                            Learning Objectives
                          </h4>
                        </div>
                        {expandedSections[`${levelIndex}-objectives`] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections[`${levelIndex}-objectives`] && (
                        <ul className="space-y-2 mt-2">
                          {level.learningObjectives.map((objective, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                              <Target className="text-accent flex-shrink-0 mt-0.5" size={16} />
                              <span>{objective}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* Resources */}
                  {level.resources && (level.resources.articles?.length > 0 || level.resources.documentation?.length > 0 || level.resources.tutorials?.length > 0) && (
                    <div className="bg-background-light dark:bg-background-dark rounded-lg p-4">
                      <button
                        onClick={() => toggleSection(levelIndex, 'resources')}
                        className="flex items-center justify-between w-full mb-2"
                      >
                        <div className="flex items-center gap-2">
                          <BookOpen className="text-blue-500" size={20} />
                          <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                            Learning Resources
                          </h4>
                        </div>
                        {expandedSections[`${levelIndex}-resources`] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections[`${levelIndex}-resources`] && (
                        <div className="space-y-3 mt-2">
                          {level.resources.articles && level.resources.articles.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-text_secondary-light dark:text-text_secondary-dark mb-2">Articles</p>
                              {level.resources.articles.map((article, idx) => (
                                <a key={idx} href={article.url} target="_blank" rel="noopener noreferrer" className="block p-2 hover:bg-surface-light dark:hover:bg-surface-dark rounded mb-2">
                                  <div className="flex items-start gap-2">
                                    <FileText className="text-blue-500 flex-shrink-0 mt-0.5" size={16} />
                                    <div>
                                      <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">{article.title}</p>
                                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">{article.description}</p>
                                    </div>
                                    <ExternalLink className="ml-auto flex-shrink-0" size={14} />
                                  </div>
                                </a>
                              ))}
                            </div>
                          )}
                          {level.resources.documentation && level.resources.documentation.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-text_secondary-light dark:text-text_secondary-dark mb-2">Documentation</p>
                              {level.resources.documentation.map((doc, idx) => (
                                <a key={idx} href={doc.url} target="_blank" rel="noopener noreferrer" className="block p-2 hover:bg-surface-light dark:hover:bg-surface-dark rounded mb-2">
                                  <div className="flex items-start gap-2">
                                    <BookOpen className="text-green-500 flex-shrink-0 mt-0.5" size={16} />
                                    <div>
                                      <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">{doc.title}</p>
                                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">{doc.description}</p>
                                    </div>
                                    <ExternalLink className="ml-auto flex-shrink-0" size={14} />
                                  </div>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Practice Projects */}
                  {level.practiceProjects && level.practiceProjects.length > 0 && (
                    <div className="bg-background-light dark:bg-background-dark rounded-lg p-4">
                      <button
                        onClick={() => toggleSection(levelIndex, 'projects')}
                        className="flex items-center justify-between w-full mb-2"
                      >
                        <div className="flex items-center gap-2">
                          <Code className="text-purple-500" size={20} />
                          <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                            Practice Projects
                          </h4>
                        </div>
                        {expandedSections[`${levelIndex}-projects`] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections[`${levelIndex}-projects`] && (
                        <div className="space-y-2 mt-2">
                          {level.practiceProjects.map((project, idx) => (
                            <div key={idx} className="p-3 bg-surface-light dark:bg-surface-dark rounded">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark">{project.title}</p>
                                <span className={`text-xs px-2 py-0.5 rounded ${
                                  project.difficulty === 'beginner' ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' :
                                  project.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400' :
                                  'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                                }`}>{project.difficulty}</span>
                              </div>
                              <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">{project.description}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Interview Questions */}
                  {level.interviewQuestions && level.interviewQuestions.length > 0 && (
                    <div className="bg-background-light dark:bg-background-dark rounded-lg p-4">
                      <button
                        onClick={() => toggleSection(levelIndex, 'interview')}
                        className="flex items-center justify-between w-full mb-2"
                      >
                        <div className="flex items-center gap-2">
                          <MessageSquare className="text-orange-500" size={20} />
                          <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                            Interview Questions
                          </h4>
                        </div>
                        {expandedSections[`${levelIndex}-interview`] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {expandedSections[`${levelIndex}-interview`] && (
                        <div className="space-y-3 mt-2">
                          {level.interviewQuestions.map((item, idx) => (
                            <div key={idx} className="p-3 bg-surface-light dark:bg-surface-dark rounded">
                              <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">Q: {item.question}</p>
                              <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">A: {item.answer}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Video Courses */}
                  <div className="bg-background-light dark:bg-background-dark rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Play className="text-primary" size={20} />
                      <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                        Video Courses
                      </h4>
                    </div>
                    <div className="space-y-3">
                      {level.courses.map((course, courseIndex) => (
                    <div
                      key={`${levelIndex}-${courseIndex}-${course.id}`}
                      className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
                        course.completed
                          ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'
                          : 'bg-background-light dark:bg-background-dark border-border-light dark:border-border-dark hover:border-primary/50'
                      }`}
                    >
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          
                          // Get fresh state from roadmap
                          if (!roadmap || updating) return
                          
                          const currentCourse = roadmap.levels[levelIndex].courses[courseIndex]
                          if (!currentCourse) return
                          
                          const newCompletedState = !currentCourse.completed
                          
                          console.log('🖱️ [CLICK] Button clicked!')
                          console.log('🖱️ [CLICK] Level:', levelIndex, 'Course Index:', courseIndex)
                          console.log('🖱️ [CLICK] Course:', currentCourse.title)
                          console.log('🖱️ [CLICK] Course ID:', currentCourse.id)
                          console.log('🖱️ [CLICK] Fresh completed state:', currentCourse.completed)
                          console.log('🖱️ [CLICK] Will toggle to:', newCompletedState)
                          
                          handleCourseToggle(levelIndex, currentCourse.id, newCompletedState)
                        }}
                        disabled={updating}
                        className="flex-shrink-0 mt-1 cursor-pointer hover:scale-110 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                        type="button"
                      >
                        {course.completed ? (
                          <CheckCircle className="text-green-600" size={20} />
                        ) : (
                          <Circle className="text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors" size={20} />
                        )}
                      </button>

                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-24 h-16 object-cover rounded flex-shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <h4 className={`font-medium text-sm mb-1 ${
                          course.completed
                            ? 'line-through text-text_secondary-light dark:text-text_secondary-dark'
                            : 'text-text_primary-light dark:text-text_primary-dark'
                        }`}>
                          {course.title}
                        </h4>
                        <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-2">
                          {course.instructor} • {course.platform} • {course.duration}
                        </p>
                        <a
                          href={course.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          <Play size={12} />
                          Watch Course
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    </div>
                  ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Quiz Modal */}
      {showQuiz && quizLevelIndex !== null && (
        <QuizModal
          roadmapId={roadmapId}
          levelIndex={quizLevelIndex}
          levelTitle={roadmap.levels[quizLevelIndex].title}
          onClose={handleQuizComplete}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 max-w-md w-full border border-border-light dark:border-border-dark">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                <Trash2 className="text-red-600" size={24} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
                  Delete Roadmap?
                </h3>
                <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                  This action cannot be undone
                </p>
              </div>
            </div>
            
            <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
              Are you sure you want to delete <span className="font-semibold text-text_primary-light dark:text-text_primary-dark">"{roadmap.title}"</span>? 
              All your progress will be permanently lost.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
