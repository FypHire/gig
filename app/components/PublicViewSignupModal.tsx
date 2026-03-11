'use client'

import React from 'react'
import { X, LogIn, UserPlus, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface PublicViewSignupModalProps {
  isOpen: boolean
  onClose: () => void
  profileName: string
  returnUrl: string
}

export default function PublicViewSignupModal({ isOpen, onClose, profileName, returnUrl }: PublicViewSignupModalProps) {
  const router = useRouter()

  if (!isOpen) return null

  const handleSignup = () => {
    // Store the return URL in sessionStorage so we can redirect back after auth
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('authReturnUrl', returnUrl)
    }
    router.push('/')
  }

  const handleSignin = () => {
    // Store the return URL in sessionStorage so we can redirect back after auth
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('authReturnUrl', returnUrl)
    }
    router.push('/')
  }

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
        <div 
          className="relative bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl border border-border-light dark:border-border-dark max-w-md w-full pointer-events-auto animate-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-background-light dark:hover:bg-background-dark transition-colors text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark"
          >
            <X size={20} />
          </button>

          {/* Content */}
          <div className="p-8">
            {/* Icon */}
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-yellow-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20">
              <LogIn size={32} className="text-black" />
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark text-center mb-3">
              Want to see more?
            </h2>

            {/* Description */}
            <p className="text-text_secondary-light dark:text-text_secondary-dark text-center mb-6">
              Join Fyphire to view {profileName}'s complete profile, connect with them, and explore thousands of opportunities.
            </p>

            {/* Benefits */}
            <div className="space-y-3 mb-8">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ArrowRight size={14} className="text-primary" />
                </div>
                <p className="text-sm text-text_primary-light dark:text-text_primary-dark">
                  View full profiles and portfolios
                </p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ArrowRight size={14} className="text-primary" />
                </div>
                <p className="text-sm text-text_primary-light dark:text-text_primary-dark">
                  Connect with professionals and companies
                </p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ArrowRight size={14} className="text-primary" />
                </div>
                <p className="text-sm text-text_primary-light dark:text-text_primary-dark">
                  Apply to jobs and post opportunities
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <button
                onClick={handleSignup}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg shadow-primary/20"
              >
                <UserPlus size={18} />
                Sign Up Free
              </button>

              <button
                onClick={handleSignin}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-background-light dark:bg-background-dark text-text_primary-light dark:text-text_primary-dark rounded-lg hover:bg-border-light dark:hover:bg-surface-dark transition-colors border border-border-light dark:border-border-dark"
              >
                <LogIn size={18} />
                Sign In
              </button>
            </div>

            {/* Footer */}
            <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark text-center mt-6">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
