'use client'

import React, { useState, useEffect } from 'react'
import { Image, Smile, Calendar, MapPin, X, Briefcase, Zap } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'

interface CreatePostProps {
  onPost: (content: string, postType?: 'post' | 'job' | 'gig', commentsEnabled?: boolean, images?: string[]) => void
}

const placeholders = [
  "Share your career wins...",
  "What's your next move?",
  "Drop some industry insights...",
  "Looking for opportunities?",
]

export default function CreatePost({ onPost }: CreatePostProps) {
  const { user } = useUser()
  const [content, setContent] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const [postType, setPostType] = useState<'post' | 'job' | 'gig'>('post')
  const [commentsEnabled, setCommentsEnabled] = useState(true)
  const [currentPlaceholder, setCurrentPlaceholder] = useState('')
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  // Typewriter effect for placeholder
  useEffect(() => {
    const targetText = placeholders[placeholderIndex]
    
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        // Typing
        if (charIndex < targetText.length) {
          setCurrentPlaceholder(targetText.slice(0, charIndex + 1))
          setCharIndex(charIndex + 1)
        } else {
          // Pause before deleting
          setTimeout(() => setIsDeleting(true), 2000)
        }
      } else {
        // Deleting
        if (charIndex > 0) {
          setCurrentPlaceholder(targetText.slice(0, charIndex - 1))
          setCharIndex(charIndex - 1)
        } else {
          // Move to next placeholder
          setIsDeleting(false)
          setPlaceholderIndex((placeholderIndex + 1) % placeholders.length)
        }
      }
    }, isDeleting ? 50 : 100)

    return () => clearTimeout(timeout)
  }, [charIndex, isDeleting, placeholderIndex])

  const handlePost = () => {
    if (content.trim()) {
      onPost(content, postType, commentsEnabled)
      setContent('')
      setIsExpanded(false)
      setPostType('post')
      setCommentsEnabled(true)
    }
  }

  const maxChars = 280

  return (
    <div className="bg-surface-light dark:bg-surface-dark border-b border-border-light/50 dark:border-border-dark/50 p-3 md:p-4">
      <div className="flex gap-3">
        {/* User Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center flex-shrink-0 overflow-hidden">
          {user?.profilePicture ? (
            <img 
              src={user.profilePicture} 
              alt={user.name} 
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-base font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'Y'}
            </span>
          )}
        </div>

        {/* Input Area */}
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder={currentPlaceholder}
            className="w-full bg-transparent text-text_primary-light dark:text-text_primary-dark placeholder:text-text_secondary-light dark:placeholder:text-text_secondary-dark text-sm md:text-base resize-none focus:outline-none"
            rows={isExpanded ? 3 : 1}
          />

          {isExpanded && (
            <>
              {/* Post Type Tags */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">Tag as:</span>
                  <button
                    onClick={() => setPostType('post')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      postType === 'post'
                        ? 'bg-primary text-black'
                        : 'bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
                    }`}
                  >
                    💭 Post
                  </button>
                  <button
                    onClick={() => setPostType('job')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      postType === 'job'
                        ? 'bg-accent text-black'
                        : 'bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-accent/10'
                    }`}
                  >
                    <Briefcase size={12} /> Job
                  </button>
                  <button
                    onClick={() => setPostType('gig')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                      postType === 'gig'
                        ? 'bg-gradient-to-r from-primary to-accent text-black'
                        : 'bg-background-light dark:bg-background-dark text-text_secondary-light dark:text-text_secondary-dark hover:bg-primary/10'
                    }`}
                  >
                    <Zap size={12} /> Gig
                  </button>
                </div>
                
                {/* Comments Toggle */}
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commentsEnabled}
                    onChange={(e) => setCommentsEnabled(e.target.checked)}
                    className="w-3.5 h-3.5 rounded accent-primary cursor-pointer"
                  />
                  <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                    Allow comments
                  </span>
                </label>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border-light/50 dark:border-border-dark/50">
                <div className="flex items-center gap-1">
                  <button className="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors">
                    <Image size={18} />
                  </button>
                  <button className="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors">
                    <Smile size={18} />
                  </button>
                  <button className="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors">
                    <Calendar size={18} />
                  </button>
                  <button className="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors">
                    <MapPin size={18} />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs ${content.length > maxChars ? 'text-red-500' : 'text-text_secondary-light dark:text-text_secondary-dark'}`}>
                    {content.length}/{maxChars}
                  </span>
                  <button
                    onClick={handlePost}
                    disabled={!content.trim() || content.length > maxChars}
                    className="px-4 py-1.5 bg-primary text-black text-sm font-bold rounded-full hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {postType === 'post' ? 'Post' : postType === 'job' ? 'Post Job' : 'Post Gig'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
