'use client'

import React from 'react'

interface NavigationProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  userEmail?: string
  onLogout: () => void
}

export default function Navigation({ activeTab, setActiveTab, userEmail, onLogout }: NavigationProps) {
  const tabs = [
    { id: 'feed', name: 'Job Feed', icon: '📋' },
    { id: 'profile', name: 'My Profile', icon: '👤' },
    { id: 'company', name: 'Company', icon: '🏢' },
    { id: 'post-job', name: 'Post Job', icon: '➕' },
  ]

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-primary-600">JobFeed</h1>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center space-x-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">
              {userEmail}
            </span>
            <button
              onClick={onLogout}
              className="btn-secondary text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
