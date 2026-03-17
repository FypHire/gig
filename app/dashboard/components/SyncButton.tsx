'use client'

import React, { useState, useEffect } from 'react'
import { UserPlus, UserCheck, Loader2, X, Check } from 'lucide-react'
import { syncApi } from '../../utils/api'
import { useUserStore as useUser } from '../../stores/userStore'

interface SyncButtonProps {
  targetUserId: string
  targetUserName: string
  className?: string
  showCounts?: boolean
  onSyncChange?: (isSynced: boolean, syncCount: number) => void
}

export default function SyncButton({ 
  targetUserId, 
  targetUserName, 
  className = '',
  showCounts = false,
  onSyncChange
}: SyncButtonProps) {
  const { user } = useUser()
  const [isSynced, setIsSynced] = useState(false)
  const [hasPendingRequest, setHasPendingRequest] = useState(false)
  const [isIncomingRequest, setIsIncomingRequest] = useState(false)
  const [syncCount, setSyncCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  // Load sync status on component mount
  useEffect(() => {
    const loadSyncStatus = async () => {
      if (!user || !targetUserId) return
      
      try {
        setLoading(true)
        const response = await syncApi.getSyncStatus(targetUserId, user._id)
        setIsSynced(response.isSynced)
        setHasPendingRequest(response.hasPendingRequest)
        setIsIncomingRequest(response.isIncomingRequest)
        setSyncCount(response.syncCount)
      } catch (error) {
        console.error('Failed to load sync status:', error)
      } finally {
        setLoading(false)
      }
    }

    loadSyncStatus()
  }, [targetUserId, user])

  const handleSyncAction = async (action: 'request' | 'accept' | 'reject' | 'unsync') => {
    if (!user || !targetUserId || actionLoading) return

    try {
      setActionLoading(true)
      let response

      if (action === 'request') {
        response = await syncApi.requestSync(targetUserId, user._id)
      } else if (action === 'accept') {
        response = await syncApi.acceptSync(targetUserId, user._id)
      } else if (action === 'reject') {
        response = await syncApi.rejectSync(targetUserId, user._id)
      } else {
        response = await syncApi.unsync(targetUserId, user._id)
      }

      setIsSynced(response.isSynced || false)
      setHasPendingRequest(response.hasPendingRequest || false)
      if (response.syncCount !== undefined) {
        setSyncCount(response.syncCount)
      }
      
      if (onSyncChange) {
        onSyncChange(response.isSynced || false, response.syncCount || syncCount)
      }
    } catch (error) {
      console.error('Failed to process sync action:', error)
      alert('Failed to process sync action. Please try again.')
    } finally {
      setActionLoading(false)
    }
  }

  // Don't show button if user is viewing their own profile
  if (!user || user._id === targetUserId) {
    return null
  }

  if (loading) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Loader2 size={16} className="animate-spin" />
        <span className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
          Loading...
        </span>
      </div>
    )
  }

  // If there's an incoming request, show accept/reject buttons
  if (hasPendingRequest && isIncomingRequest) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <button
          onClick={() => handleSyncAction('accept')}
          disabled={actionLoading}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg font-medium text-sm transition-all duration-200 hover:bg-primary/90 shadow-md hover:shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {actionLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              <Check size={16} />
              Accept
            </>
          )}
        </button>
        <button
          onClick={() => handleSyncAction('reject')}
          disabled={actionLoading}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm transition-all duration-200 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <X size={16} />
          Reject
        </button>
        {showCounts && (
          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
            {syncCount} synced
          </div>
        )}
      </div>
    )
  }

  // If synced, show unsync button
  if (isSynced) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <button
          onClick={() => handleSyncAction('unsync')}
          disabled={actionLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {actionLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              <UserCheck size={16} />
              Synced
            </>
          )}
        </button>
        {showCounts && (
          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
            {syncCount} synced
          </div>
        )}
      </div>
    )
  }

  // If there's a pending outgoing request, show "Request Sent" with cancel option
  if (hasPendingRequest && !isIncomingRequest) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <button
          onClick={() => handleSyncAction('unsync')}
          disabled={actionLoading}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Click to cancel request"
        >
          {actionLoading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              <UserPlus size={16} />
              Request Sent
            </>
          )}
        </button>
        {showCounts && (
          <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
            {syncCount} synced
          </div>
        )}
      </div>
    )
  }

  // Default: show sync request button
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <button
        onClick={() => handleSyncAction('request')}
        disabled={actionLoading}
        className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg font-medium text-sm transition-all duration-200 hover:bg-primary/90 shadow-md hover:shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {actionLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <>
            <UserPlus size={16} />
            Sync
          </>
        )}
      </button>
      {showCounts && (
        <div className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
          {syncCount} synced
        </div>
      )}
    </div>
  )
}

