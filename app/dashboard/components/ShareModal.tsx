'use client'

import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Link2, Mail, MessageCircle, Copy, Check, Facebook, Twitter, Linkedin } from 'lucide-react'

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  postId: string
  postType: 'job' | 'post'
  title?: string
}

// 🔄 BACKEND: This component handles sharing posts/jobs
// API Endpoint needed: POST /api/posts/[postId]/share or POST /api/jobs/[jobId]/share
// Request body: { platform: string, sharedBy: userId }
// This tracks share analytics

export default function ShareModal({ isOpen, onClose, postId, postType, title }: ShareModalProps) {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  // 🔄 BACKEND: Generate shareable URL based on post type
  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/share/${postType}/${postId}`
  const shareTitle = title || `Check out this ${postType} on FypHire`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      
      // 🔄 BACKEND: Track share event
      // await fetch(`/api/${postType}s/${postId}/share`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ platform: 'copy_link' })
      // })
      
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy link:', error)
    }
  }

  const handleShare = async (platform: string) => {
    // 🔄 BACKEND: Track share event
    // await fetch(`/api/${postType}s/${postId}/share`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ platform })
    // })

    const encodedUrl = encodeURIComponent(shareUrl)
    const encodedTitle = encodeURIComponent(shareTitle)

    let shareLink = ''

    switch (platform) {
      case 'twitter':
        shareLink = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`
        break
      case 'facebook':
        shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
        break
      case 'linkedin':
        shareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
        break
      case 'whatsapp':
        shareLink = `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`
        break
      case 'email':
        shareLink = `mailto:?subject=${encodedTitle}&body=${encodedUrl}`
        break
    }

    if (shareLink) {
      window.open(shareLink, '_blank', 'width=600,height=400')
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl max-w-md w-full border border-border-light dark:border-border-dark">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light dark:border-border-dark">
          <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
            Share {postType === 'job' ? 'Job' : 'Post'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Copy Link */}
          <div className="flex items-center gap-3 p-4 bg-background-light dark:bg-background-dark rounded-xl border border-border-light dark:border-border-dark">
            <div className="flex-1 overflow-hidden">
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-1">
                Share link
              </p>
              <p className="text-sm text-text_primary-light dark:text-text_primary-dark truncate">
                {shareUrl}
              </p>
            </div>
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check size={18} />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={18} />
                  Copy
                </>
              )}
            </button>
          </div>

          {/* Social Media Options */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-text_secondary-light dark:text-text_secondary-dark mb-3">
              Share via
            </p>

            {/* Twitter */}
            <button
              onClick={() => handleShare('twitter')}
              className="w-full flex items-center gap-4 p-4 hover:bg-background-light dark:hover:bg-background-dark rounded-xl transition-colors group"
            >
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <Twitter size={20} className="text-white" fill="white" />
              </div>
              <span className="font-medium text-text_primary-light dark:text-text_primary-dark group-hover:text-blue-500 transition-colors">
                Share on Twitter
              </span>
            </button>

            {/* LinkedIn */}
            <button
              onClick={() => handleShare('linkedin')}
              className="w-full flex items-center gap-4 p-4 hover:bg-background-light dark:hover:bg-background-dark rounded-xl transition-colors group"
            >
              <div className="w-10 h-10 bg-blue-700 rounded-full flex items-center justify-center">
                <Linkedin size={20} className="text-white" fill="white" />
              </div>
              <span className="font-medium text-text_primary-light dark:text-text_primary-dark group-hover:text-blue-700 transition-colors">
                Share on LinkedIn
              </span>
            </button>

            {/* Facebook */}
            <button
              onClick={() => handleShare('facebook')}
              className="w-full flex items-center gap-4 p-4 hover:bg-background-light dark:hover:bg-background-dark rounded-xl transition-colors group"
            >
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Facebook size={20} className="text-white" fill="white" />
              </div>
              <span className="font-medium text-text_primary-light dark:text-text_primary-dark group-hover:text-blue-600 transition-colors">
                Share on Facebook
              </span>
            </button>

            {/* WhatsApp */}
            <button
              onClick={() => handleShare('whatsapp')}
              className="w-full flex items-center gap-4 p-4 hover:bg-background-light dark:hover:bg-background-dark rounded-xl transition-colors group"
            >
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <MessageCircle size={20} className="text-white" fill="white" />
              </div>
              <span className="font-medium text-text_primary-light dark:text-text_primary-dark group-hover:text-green-500 transition-colors">
                Share on WhatsApp
              </span>
            </button>

            {/* Email */}
            <button
              onClick={() => handleShare('email')}
              className="w-full flex items-center gap-4 p-4 hover:bg-background-light dark:hover:bg-background-dark rounded-xl transition-colors group"
            >
              <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                <Mail size={20} className="text-white" />
              </div>
              <span className="font-medium text-text_primary-light dark:text-text_primary-dark group-hover:text-gray-600 transition-colors">
                Share via Email
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
