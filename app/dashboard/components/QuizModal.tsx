'use client'

import React, { useState, useEffect } from 'react'
import { X, CheckCircle, XCircle, Loader2, Award } from 'lucide-react'

interface Question {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

interface QuizModalProps {
  roadmapId: string
  levelIndex: number
  levelTitle: string
  onClose: () => void
}

export default function QuizModal({ roadmapId, levelIndex, levelTitle, onClose }: QuizModalProps) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [showResults, setShowResults] = useState(false)
  const [results, setResults] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    generateQuiz()
  }, [])

  const generateQuiz = async () => {
    try {
      console.log('🎯 [QUIZ MODAL] Generating quiz for level:', levelIndex)
      
      const response = await fetch(`/api/roadmap/${roadmapId}/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ levelIndex })
      })

      console.log('📊 [QUIZ MODAL] Response status:', response.status)
      const data = await response.json()
      console.log('📦 [QUIZ MODAL] Response data:', data)
      
      if (data.success && data.data.questions && data.data.questions.length > 0) {
        console.log('✅ [QUIZ MODAL] Quiz loaded, questions:', data.data.questions.length)
        setQuestions(data.data.questions)
        setAnswers(new Array(data.data.questions.length).fill(-1))
      } else {
        console.error('❌ [QUIZ MODAL] Invalid quiz data:', data)
        alert('Failed to generate quiz. Please try again.')
        onClose()
      }
    } catch (error) {
      console.error('💥 [QUIZ MODAL] Error generating quiz:', error)
      alert('An error occurred while generating the quiz.')
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = answerIndex
    setAnswers(newAnswers)
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      submitQuiz()
    }
  }

  const submitQuiz = async () => {
    setSubmitting(true)
    try {
      const response = await fetch(`/api/roadmap/${roadmapId}/quiz`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ levelIndex, answers, questions })
      })

      const data = await response.json()
      if (data.success) {
        setResults(data.data)
        setShowResults(true)
      }
    } catch (error) {
      console.error('Error submitting quiz:', error)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-8 max-w-2xl w-full mx-4">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-primary" size={48} />
            <p className="text-text_primary-light dark:text-text_primary-dark">
              Generating your quiz...
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (showResults) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-8 max-w-2xl w-full">
          <div className="text-center">
            <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${
              results.passed ? 'bg-green-500/20' : 'bg-orange-500/20'
            }`}>
              {results.passed ? (
                <Award className="text-green-600" size={48} />
              ) : (
                <XCircle className="text-orange-600" size={48} />
              )}
            </div>
            <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
              {results.passed ? 'Congratulations!' : 'Keep Learning!'}
            </h2>
            <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
              You scored {results.score}% ({results.correct}/{results.total} correct)
            </p>
            {results.passed ? (
              <p className="text-green-600 dark:text-green-400 mb-6">
                Great job! You've mastered this level. Ready for the next challenge?
              </p>
            ) : (
              <p className="text-orange-600 dark:text-orange-400 mb-6">
                You need 70% to pass. Review the courses and try again!
              </p>
            )}
            <button
              onClick={onClose}
              className="px-6 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
            >
              Continue Learning
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Safety check
  if (!questions || questions.length === 0 || !questions[currentQuestion]) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-8 max-w-md w-full text-center">
          <XCircle className="text-red-600 mx-auto mb-4" size={48} />
          <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
            Quiz Error
          </h3>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-4">
            Failed to load quiz questions. Please try again.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    )
  }

  const question = questions[currentQuestion]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
              {levelTitle} - Quiz
            </h2>
            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
              Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Progress */}
        <div className="w-full bg-background-light dark:bg-background-dark rounded-full h-2 mb-6">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-4">
            {question.question}
          </h3>
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  answers[currentQuestion] === index
                    ? 'border-primary bg-primary/10'
                    : 'border-border-light dark:border-border-dark hover:border-primary/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    answers[currentQuestion] === index
                      ? 'border-primary bg-primary'
                      : 'border-border-light dark:border-border-dark'
                  }`}>
                    {answers[currentQuestion] === index && (
                      <CheckCircle className="text-black" size={16} />
                    )}
                  </div>
                  <span className="text-text_primary-light dark:text-text_primary-dark">
                    {option}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="px-4 py-2 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-border-light/20 dark:hover:bg-border-dark/20 transition-colors"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={answers[currentQuestion] === -1 || submitting}
            className="px-6 py-2 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="animate-spin" size={16} />
                Submitting...
              </>
            ) : currentQuestion === questions.length - 1 ? (
              'Submit Quiz'
            ) : (
              'Next Question'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
