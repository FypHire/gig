'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Send, Bot, User as UserIcon, Loader2, Sparkles, CheckCircle } from 'lucide-react'
import { useUserStore as useUser } from '@/app/stores/userStore'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface AIRoadmapChatProps {
  onRoadmapCreated: (roadmapId: string) => void
}

export default function AIRoadmapChat({ onRoadmapCreated }: AIRoadmapChatProps) {
  const { user } = useUser()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [isReadyToCreate, setIsReadyToCreate] = useState(false)
  const [visualizationType, setVisualizationType] = useState<'flowchart' | 'linear'>('flowchart')
  const [cooldown, setCooldown] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const lastRequestTime = useRef<number>(0)

  useEffect(() => {
    // Initial greeting
    if (messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: `Hi ${user?.name || 'there'}! 👋 I'm your AI learning advisor. I'll help you create a personalized learning roadmap.\n\nWhat would you like to learn? (e.g., "I want to become a web developer" or "I want to learn machine learning")`
      }])
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    console.log('🚀 [FRONTEND] Sending chat request...')
    console.log('📝 User ID:', user?._id)
    console.log('💬 Message:', userMessage)
    console.log('📚 Conversation history length:', messages.length)
    console.log('⏰ Timestamp:', new Date().toISOString())

    try {
      const startTime = Date.now()
      const response = await fetch('/api/roadmap/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?._id,
          message: userMessage,
          conversationHistory: messages
        })
      })

      const requestDuration = Date.now() - startTime
      console.log(`⏱️ [FRONTEND] Request completed in ${requestDuration}ms`)
      console.log('📊 Response status:', response.status)
      console.log('📋 Response headers:', Object.fromEntries(response.headers.entries()))

      const data = await response.json()
      console.log('📦 [FRONTEND] Response data:', data)

      if (data.success) {
        console.log('✅ [FRONTEND] Success! AI responded')
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.data.message
        }])

        if (data.data.isReadyToCreate) {
          console.log('🎯 [FRONTEND] Ready to create roadmap!')
          setIsReadyToCreate(true)
        }
      } else {
        console.log('❌ [FRONTEND] Request failed:', data.error)
        // Handle rate limit error specifically
        if (response.status === 429 || data.rateLimitError) {
          console.log('⏳ [FRONTEND] Rate limit detected')
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: '⏳ I\'m getting too many requests right now. Please wait 30 seconds and try again.\n\nTip: OpenRouter\'s free tier has rate limits. You can continue our conversation in a moment!'
          }])
        } else {
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: data.error || 'Sorry, I encountered an error. Please try again.'
          }])
        }
      }
    } catch (error) {
      console.error('💥 [FRONTEND] Chat error:', error)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.'
      }])
    } finally {
      setLoading(false)
      console.log('🏁 [FRONTEND] Request cycle complete')
    }
  }

  const handleCreateRoadmap = async () => {
    setGenerating(true)

    try {
      // Choose endpoint based on visualization type
      const endpoint = visualizationType === 'flowchart' 
        ? '/api/roadmap/generate-flowchart'
        : '/api/roadmap/generate'

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?._id,
          conversationHistory: messages
        })
      })

      const data = await response.json()

      if (data.success) {
        const roadmapData = data.data || data.roadmap
        const itemCount = visualizationType === 'flowchart' 
          ? `${roadmapData.nodes?.length || 0} topics`
          : `${roadmapData.levels?.length || 0} levels`
        
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `🎉 Great! I've created your personalized ${visualizationType === 'flowchart' ? 'interactive flowchart' : 'learning'} roadmap: "${roadmapData.title}"\n\nIt includes ${itemCount} with curated resources. Let's get started!`
        }])
        
        // Notify parent component
        setTimeout(() => {
          onRoadmapCreated(roadmapData._id)
        }, 2000)
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Sorry, I couldn\'t create the roadmap. Please try again.'
        }])
      }
    } catch (error) {
      console.error('Roadmap generation error:', error)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, something went wrong while creating your roadmap.'
      }])
    } finally {
      setGenerating(false)
      setIsReadyToCreate(false)
    }
  }

  return (
    <div className="flex flex-col h-[600px] bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border-light dark:border-border-dark">
        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
          <Bot className="text-primary" size={24} />
        </div>
        <div>
          <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
            AI Learning Advisor
          </h3>
          <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
            Let's create your personalized roadmap
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="text-primary" size={16} />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-primary text-black'
                  : 'bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
            {message.role === 'user' && (
              <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                <UserIcon className="text-accent" size={16} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Bot className="text-primary" size={16} />
            </div>
            <div className="bg-background-light dark:bg-background-dark rounded-lg p-3">
              <Loader2 className="animate-spin text-primary" size={16} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border-light dark:border-border-dark space-y-2">
        {isReadyToCreate ? (
          <div className="space-y-3">
            {/* Visualization Type Selector */}
            <div className="bg-background-light dark:bg-background-dark rounded-lg p-3 border border-border-light dark:border-border-dark">
              <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark mb-2">
                Choose your roadmap style:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setVisualizationType('flowchart')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    visualizationType === 'flowchart'
                      ? 'border-primary bg-primary/10'
                      : 'border-border-light dark:border-border-dark hover:border-primary/50'
                  }`}
                >
                  <div className="text-2xl mb-1">🗺️</div>
                  <div className="text-xs font-semibold text-text_primary-light dark:text-text_primary-dark">
                    Interactive Flowchart
                  </div>
                  <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
                    Visual roadmap.sh style
                  </div>
                </button>
                <button
                  onClick={() => setVisualizationType('linear')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    visualizationType === 'linear'
                      ? 'border-primary bg-primary/10'
                      : 'border-border-light dark:border-border-dark hover:border-primary/50'
                  }`}
                >
                  <div className="text-2xl mb-1">📚</div>
                  <div className="text-xs font-semibold text-text_primary-light dark:text-text_primary-dark">
                    Linear Path
                  </div>
                  <div className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
                    Step-by-step levels
                  </div>
                </button>
              </div>
            </div>

            <button
              onClick={handleCreateRoadmap}
              disabled={generating}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg font-semibold transition-all disabled:opacity-50"
            >
              {generating ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Creating Your Roadmap...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Create My Learning Roadmap
                </>
              )}
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type your message..."
                disabled={loading}
                className="flex-1 px-4 py-3 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-text_primary-light dark:text-text_primary-dark disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="px-4 py-3 bg-primary hover:bg-primary/90 text-black rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={20} />
              </button>
            </div>
            {messages.length >= 3 && (
              <button
                onClick={() => setIsReadyToCreate(true)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-lg text-sm font-medium transition-all"
              >
                <Sparkles size={16} />
                Skip Chat & Create Roadmap Now
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
