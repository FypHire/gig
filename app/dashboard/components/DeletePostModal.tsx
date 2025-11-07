'use client'

import React from 'react'
import { X, Trash2, AlertTriangle } from 'lucide-react'

interface DeletePostModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isDeleting: boolean
}

export default function DeletePostModal({ isOpen, onClose, onConfirm, isDeleting }: DeletePostModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl max-w-md w-full border border-border-light/50 dark:border-border-dark/50 animate-slideUp">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light/50 dark:border-border-dark/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="text-red-600 dark:text-red-500" size={20} />
            </div>
            <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark">
              Delete Post
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-full transition-colors disabled:opacity-50"
          >
            <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-text_primary-light dark:text-text_primary-dark mb-2">
            Are you sure you want to delete this post?
          </p>
          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
            This action cannot be undone. The post will be permanently removed from your profile and feed.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-border-light/50 dark:border-border-dark/50">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="px-6 py-2.5 rounded-lg font-medium text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-background-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isDeleting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
  )
}
