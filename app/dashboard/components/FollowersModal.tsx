'use client'

import React, { useState, useEffect } from 'react'
import { X, Users, UserCheck, Search } from 'lucide-react'
import { followApi } from '../../utils/api'
import FollowButton from './FollowButton'

interface FollowersModalProps {
  isOpen: boolean
  onClose: () => void
  userId: string
  userName: string
  type: 'followers' | 'following'
}

export default function FollowersModal({ 
  isOpen, 
  onClose, 
  userId, 
  userName, 
  type 
}: FollowersModalProps) {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  // Load users when modal opens
  useEffect(() => {
    if (isOpen) {
      loadUsers()
    }
  }, [isOpen, userId, type, page])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const response = type === 'followers' 
        ? await followApi.getFollowers(userId, { limit: 20, page })
        : await followApi.getFollowing(userId, { limit: 20, page })
      
      if (page === 1) {
        setUsers(response[type])
      } else {
        setUsers(prev => [...prev, ...response[type]])
      }
      
      setHasMore(response.pagination.page < response.pagination.pages)
    } catch (error) {
      console.error(`Failed to load ${type}:`, error)
    } finally {
      setLoading(false)
    }
  }

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1)
    }
  }

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
              <Users size={20} className="text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {type === 'followers' ? 'Followers' : 'Following'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {userName}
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

        {/* Search */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${type}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto">
          {loading && page === 1 ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 px-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <Users size={24} className="text-gray-400" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No {type} found
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                {searchTerm 
                  ? `No ${type} match your search.`
                  : `This user doesn't have any ${type} yet.`
                }
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {filteredUsers.map((user) => (
                <div key={user._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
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
                          Professional
                        </span>
                      )}
                    </div>
                  </div>
                  <FollowButton
                    targetUserId={user._id}
                    targetUserName={user.name}
                    className="text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Load More Button */}
          {hasMore && !loading && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleLoadMore}
                className="w-full py-2 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
              >
                Load More
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
