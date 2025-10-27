'use client'

import React, { useState, useEffect } from 'react'
import { Search, User, Building, X } from 'lucide-react'
import { userApi } from '../../utils/api'
import FollowButton from './FollowButton'

interface UserSearchProps {
  isOpen: boolean
  onClose: () => void
  onUserSelect?: (userId: string) => void
}

export default function UserSearch({ isOpen, onUserSelect, onClose }: UserSearchProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  // Search users with debounce
  useEffect(() => {
    if (!searchTerm.trim()) {
      setUsers([])
      setHasSearched(false)
      return
    }

    const timeoutId = setTimeout(() => {
      searchUsers()
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  const searchUsers = async () => {
    try {
      setLoading(true)
      const response = await userApi.getUsers({ 
        search: searchTerm, 
        limit: 20 
      })
      setUsers(response.users)
      setHasSearched(true)
    } catch (error) {
      console.error('Error searching users:', error)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const handleUserSelect = async (userId: string) => {
    setSelectedUserId(userId)
    if (onUserSelect) {
      onUserSelect(userId)
    }
    // Close the modal after a short delay to show loading state
    setTimeout(() => {
      onClose()
      setSelectedUserId(null)
    }, 100)
  }

  const handleUserClick = (userId: string) => {
    handleUserSelect(userId)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
              <Search size={20} className="text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Search Users
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Find and connect with other users
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              autoFocus
            />
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : !hasSearched ? (
            <div className="flex flex-col items-center justify-center py-8 px-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <Search size={24} className="text-gray-400" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Search for users
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                Enter a name or email to find other users on the platform.
              </p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 px-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <User size={24} className="text-gray-400" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No users found
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                Try searching with a different name or email.
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {users.map((user) => (
                <div 
                  key={user._id} 
                  className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                    selectedUserId === user._id 
                      ? 'bg-primary/10 cursor-wait' 
                      : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer'
                  }`}
                  onClick={() => !selectedUserId && handleUserClick(user._id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-medium text-sm">
                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {user.name}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {user.email}
                      </p>
                      {user.isProfessional && (
                        <span className="inline-block px-2 py-1 text-xs bg-primary/10 text-primary rounded-full mt-1">
                          <Building size={10} className="inline mr-1" />
                          Professional
                        </span>
                      )}
                    </div>
                  </div>
                  {selectedUserId === user._id ? (
                    <div className="flex items-center gap-2 text-primary">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">Loading...</span>
                    </div>
                  ) : (
                    <FollowButton
                      targetUserId={user._id}
                      targetUserName={user.name}
                      className="text-xs"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
