'use client'

import React, { useState } from 'react'
import { X, Check, BookOpen, FileText, Video, Code, ExternalLink, Clock, ChevronDown, ChevronUp, Award } from 'lucide-react'
import NodeQuizModal from './NodeQuizModal'

interface Node {
  id: string
  title: string
  description: string
  type: 'core' | 'optional' | 'tool' | 'subtopic'
  category?: string
  position: { x: number; y: number }
  resources: {
    articles: Array<{ title: string; url: string; description: string }>
    documentation: Array<{ title: string; url: string; description: string }>
    tutorials: Array<{ title: string; url: string; description: string }>
    videos: Array<{ title: string; url: string; description: string; platform: string }>
  }
  practiceProjects: Array<{ title: string; description: string; difficulty: string }>
  interviewQuestions: Array<{ question: string; answer: string }>
  courses: any[]
  completed: boolean
  estimatedHours?: number
  prerequisites: string[]
  relatedNodes: string[]
}

interface NodeDetailPanelProps {
  node: Node | null
  isOpen: boolean
  onClose: () => void
  onMarkComplete: (nodeId: string) => void
  allNodes: Node[]
  roadmapId: string
}

export default function NodeDetailPanel({ 
  node, 
  isOpen, 
  onClose, 
  onMarkComplete,
  allNodes,
  roadmapId
}: NodeDetailPanelProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    resources: true,
    projects: false,
    interviews: false,
    courses: false
  })
  const [showQuiz, setShowQuiz] = useState(false)

  if (!isOpen || !node) return null

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const getNodeTypeLabel = (type: string) => {
    switch (type) {
      case 'core': return { label: 'Core Topic', color: 'bg-yellow-400 text-gray-900' }
      case 'optional': return { label: 'Optional', color: 'bg-amber-200 text-gray-800' }
      case 'tool': return { label: 'Tool', color: 'bg-green-400 text-gray-900' }
      case 'subtopic': return { label: 'Subtopic', color: 'bg-orange-200 text-gray-800' }
      default: return { label: 'Topic', color: 'bg-gray-200 text-gray-800' }
    }
  }

  const typeInfo = getNodeTypeLabel(node.type)

  const prerequisiteNodes = node.prerequisites
    .map(id => allNodes.find(n => n.id === id))
    .filter(Boolean) as Node[]

  const relatedNodesData = node.relatedNodes
    .map(id => allNodes.find(n => n.id === id))
    .filter(Boolean) as Node[]

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-full md:w-[600px] bg-white dark:bg-gray-900 shadow-2xl z-50 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-6 z-10">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${typeInfo.color}`}>
                  {typeInfo.label}
                </span>
                {node.completed && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 flex items-center gap-1">
                    <Check size={12} />
                    Completed
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {node.title}
              </h2>
              {node.estimatedHours && (
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Clock size={16} />
                  <span>~{node.estimatedHours} hours</span>
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <p className="text-gray-700 dark:text-gray-300 mb-4">
            {node.description}
          </p>

          {/* Action Buttons */}
          <div className="space-y-2">
            {node.quizTaken && node.quizScore !== null && (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-900 dark:text-blue-300">
                    Quiz Score: {node.quizScore}%
                  </span>
                  {node.quizScore >= 70 ? (
                    <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded">
                      Passed ✓
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 rounded">
                      Not Passed
                    </span>
                  )}
                </div>
              </div>
            )}

            {!node.completed && (
              <>
                <button
                  onClick={() => setShowQuiz(true)}
                  className="w-full py-3 bg-accent hover:bg-accent/90 text-black font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Award size={20} />
                  Take Quiz (10 Questions)
                </button>
                <button
                  onClick={() => onMarkComplete(node.id)}
                  className="w-full py-3 bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Check size={20} />
                  Mark as Complete
                </button>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Prerequisites */}
          {prerequisiteNodes.length > 0 && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
                📋 Prerequisites
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-400 mb-2">
                Complete these topics first:
              </p>
              <div className="flex flex-wrap gap-2">
                {prerequisiteNodes.map(prereq => (
                  <span
                    key={prereq.id}
                    className={`px-3 py-1 rounded-lg text-sm ${
                      prereq.completed
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {prereq.completed && <Check size={12} className="inline mr-1" />}
                    {prereq.title}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Resources Section */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleSection('resources')}
              className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
            >
              <div className="flex items-center gap-2">
                <BookOpen size={20} className="text-primary" />
                <h3 className="font-semibold text-lg">Free Resources</h3>
              </div>
              {expandedSections.resources ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
            
            {expandedSections.resources && (
              <div className="p-4 space-y-4">
                {/* Articles */}
                {node.resources.articles.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2 flex items-center gap-2">
                      <FileText size={16} className="text-yellow-500" />
                      Articles
                    </h4>
                    <div className="space-y-2">
                      {node.resources.articles.map((article, idx) => (
                        <a
                          key={idx}
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary transition-colors group"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-medium text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                                {article.title}
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {article.description}
                              </p>
                            </div>
                            <ExternalLink size={16} className="text-gray-400 ml-2 flex-shrink-0" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Documentation */}
                {node.resources.documentation.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2 flex items-center gap-2">
                      <BookOpen size={16} className="text-blue-500" />
                      Documentation
                    </h4>
                    <div className="space-y-2">
                      {node.resources.documentation.map((doc, idx) => (
                        <a
                          key={idx}
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary transition-colors group"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-medium text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                                {doc.title}
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {doc.description}
                              </p>
                            </div>
                            <ExternalLink size={16} className="text-gray-400 ml-2 flex-shrink-0" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tutorials */}
                {node.resources.tutorials.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2 flex items-center gap-2">
                      <Code size={16} className="text-green-500" />
                      Tutorials
                    </h4>
                    <div className="space-y-2">
                      {node.resources.tutorials.map((tutorial, idx) => (
                        <a
                          key={idx}
                          href={tutorial.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary transition-colors group"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-medium text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                                {tutorial.title}
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {tutorial.description}
                              </p>
                            </div>
                            <ExternalLink size={16} className="text-gray-400 ml-2 flex-shrink-0" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Videos */}
                {node.resources.videos.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2 flex items-center gap-2">
                      <Video size={16} className="text-red-500" />
                      Video Courses
                    </h4>
                    <div className="space-y-2">
                      {node.resources.videos.map((video, idx) => (
                        <a
                          key={idx}
                          href={video.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary transition-colors group"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-xs rounded">
                                  {video.platform}
                                </span>
                              </div>
                              <div className="font-medium text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                                {video.title}
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {video.description}
                              </p>
                            </div>
                            <ExternalLink size={16} className="text-gray-400 ml-2 flex-shrink-0" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Practice Projects */}
          {node.practiceProjects.length > 0 && (
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection('projects')}
                className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Code size={20} className="text-primary" />
                  <h3 className="font-semibold text-lg">Practice Projects</h3>
                </div>
                {expandedSections.projects ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              
              {expandedSections.projects && (
                <div className="p-4 space-y-3">
                  {node.practiceProjects.map((project, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {project.title}
                        </h4>
                        <span className={`px-2 py-1 text-xs rounded ${
                          project.difficulty === 'Beginner' 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                            : project.difficulty === 'Intermediate'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                        }`}>
                          {project.difficulty}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {project.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Interview Questions */}
          {node.interviewQuestions.length > 0 && (
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection('interviews')}
                className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <FileText size={20} className="text-primary" />
                  <h3 className="font-semibold text-lg">Interview Questions</h3>
                </div>
                {expandedSections.interviews ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              
              {expandedSections.interviews && (
                <div className="p-4 space-y-4">
                  {node.interviewQuestions.map((qa, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                        Q: {qa.question}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        <span className="font-medium">A:</span> {qa.answer}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Related Topics */}
          {relatedNodesData.length > 0 && (
            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
              <h3 className="font-semibold text-purple-900 dark:text-purple-300 mb-2">
                🔗 Related Topics
              </h3>
              <p className="text-sm text-purple-800 dark:text-purple-400 mb-2">
                You might also want to explore:
              </p>
              <div className="flex flex-wrap gap-2">
                {relatedNodesData.map(related => (
                  <span
                    key={related.id}
                    className="px-3 py-1 bg-white dark:bg-gray-800 rounded-lg text-sm text-gray-700 dark:text-gray-300"
                  >
                    {related.title}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quiz Modal */}
      {node && (
        <NodeQuizModal
          isOpen={showQuiz}
          onClose={() => {
            setShowQuiz(false)
            // Optionally refresh the node data here
          }}
          roadmapId={roadmapId}
          nodeId={node.id}
          nodeTitle={node.title}
        />
      )}
    </>
  )
}
