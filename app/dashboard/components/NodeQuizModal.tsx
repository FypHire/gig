'use client'

import React, { useState, useEffect } from 'react'
import { X, CheckCircle, XCircle, Loader2, Award } from 'lucide-react'

interface Question {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

interface NodeQuizModalProps {
  isOpen: boolean
  onClose: () => void
  roadmapId: string
  nodeId: string
  nodeTitle: string
}

export default function NodeQuizModal({
  isOpen,
  onClose,
  roadmapId,
  nodeId,
  nodeTitle
}: NodeQuizModalProps) {
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<number[]>([])
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [passed, setPassed] = useState(false)

  useEffect(() => {
    if (isOpen) {
      loadQuiz()
    }
  }, [isOpen, roadmapId, nodeId])

  const loadQuiz = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/roadmap/${roadmapId}/node-quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId })
      })

      const data = await response.json()
      
      if (data.success) {
        setQuestions(data.quiz.questions)
        setAnswers(new Array(data.quiz.questions.length).fill(-1))
      } else {
        alert('Failed to load quiz. Please try again.')
        onClose()
      }
    } catch (error) {
      console.error('Error loading quiz:', error)
      alert('Failed to load quiz. Please try again.')
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
    const newAnswers = [...answers]
    newAnswers[questionIndex] = optionIndex
    setAnswers(newAnswers)
  }

  const handleSubmit = async () => {
    // Check if all questions are answered
    if (answers.includes(-1)) {
      alert('Please answer all questions before submitting.')
      return
    }

    setSubmitting(true)

    // Calculate score
    let correct = 0
    questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) {
        correct++
      }
    })

    const finalScore = Math.round((correct / questions.length) * 100)
    setScore(finalScore)
    setPassed(finalScore >= 70)

    // Submit to backend
    try {
      const response = await fetch(`/api/roadmap/${roadmapId}/node-quiz`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodeId,
          answers,
          score: finalScore
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setShowResults(true)
      }
    } catch (error) {
      console.error('Error submitting quiz:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRetry = () => {
    setAnswers(new Array(questions.length).fill(-1))
    setShowResults(false)
    setScore(0)
    setPassed(false)
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden pointer-events-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Quiz: {nodeTitle}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {questions.length} questions • Pass with 70% or higher
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin text-primary" size={48} />
              </div>
            ) : showResults ? (
              <div className="text-center py-8">
                <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
                  passed ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
                }`}>
                  {passed ? (
                    <Award className="text-green-600 dark:text-green-400" size={48} />
                  ) : (
                    <XCircle className="text-red-600 dark:text-red-400" size={48} />
                  )}
                </div>

                <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {passed ? 'Congratulations!' : 'Keep Learning!'}
                </h3>
                <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
                  Your Score: {score}%
                </p>

                {passed ? (
                  <p className="text-gray-700 dark:text-gray-300 mb-6">
                    You've passed the quiz and completed this topic! 🎉
                  </p>
                ) : (
                  <p className="text-gray-700 dark:text-gray-300 mb-6">
                    You need 70% to pass. Review the materials and try again!
                  </p>
                )}

                {/* Show correct answers */}
                <div className="text-left space-y-4 mt-8">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Review Answers:</h4>
                  {questions.map((q, qIndex) => (
                    <div key={qIndex} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <p className="font-medium text-gray-900 dark:text-white mb-2">
                        {qIndex + 1}. {q.question}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((option, oIndex) => (
                          <div
                            key={oIndex}
                            className={`p-2 rounded ${
                              oIndex === q.correctAnswer
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                : oIndex === answers[qIndex] && answers[qIndex] !== q.correctAnswer
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                : 'bg-white dark:bg-gray-700'
                            }`}
                          >
                            {option}
                            {oIndex === q.correctAnswer && ' ✓'}
                            {oIndex === answers[qIndex] && answers[qIndex] !== q.correctAnswer && ' ✗'}
                          </div>
                        ))}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex gap-4 justify-center mt-8">
                  {!passed && (
                    <button
                      onClick={handleRetry}
                      className="px-6 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-colors"
                    >
                      Try Again
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className="px-6 py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-semibold transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {questions.map((question, qIndex) => (
                  <div key={qIndex} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="font-semibold text-gray-900 dark:text-white mb-4">
                      {qIndex + 1}. {question.question}
                    </p>
                    <div className="space-y-2">
                      {question.options.map((option, oIndex) => (
                        <button
                          key={oIndex}
                          onClick={() => handleAnswerSelect(qIndex, oIndex)}
                          className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                            answers[qIndex] === oIndex
                              ? 'border-primary bg-primary/10'
                              : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
                          }`}
                        >
                          <span className="font-medium mr-2">
                            {String.fromCharCode(65 + oIndex)}.
                          </span>
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {!loading && !showResults && (
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {answers.filter(a => a !== -1).length} of {questions.length} answered
              </p>
              <button
                onClick={handleSubmit}
                disabled={submitting || answers.includes(-1)}
                className="px-6 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Submitting...
                  </>
                ) : (
                  'Submit Quiz'
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
