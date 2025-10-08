'use client'

import React, { useEffect, useState } from 'react'

interface NavigationProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  userEmail?: string
  onLogout: () => void
}

export default function Navigation({ activeTab, setActiveTab, userEmail, onLogout }: NavigationProps) {
  const tabs = [
    { id: 'feed', name: 'Job Feed', icon: '✨' },
    { id: 'chats', name: 'Messages', icon: '💭' },
    { id: 'profile', name: 'My Profile', icon: '🦋' },
    { id: 'company', name: 'Company', icon: '🏝️' },
    { id: 'post-job', name: 'Post Job', icon: '🔥' },
  ]


  return (
    <aside className="fixed left-0 top-0 h-screen w-60 flex flex-col z-40 bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark hidden lg:flex overflow-hidden">
      {/* Logo Section - Fixed */}
      <div className="flex-shrink-0 p-3 border-b border-border-light dark:border-border-dark">
        <div className="text-center">
          <img
            src="/assets/fyphiredarkmode.png"
            alt="FypHire Logo"
            className="h-auto w-full max-w-[180px] min-h-[40px] mx-auto block dark:hidden object-contain"
            loading="eager"
          />
          <img
            src="/assets/fyphirelightmode.png"
            alt="FypHire Logo"
            className="h-auto w-full max-w-[180px] min-h-[40px] mx-auto hidden dark:block object-contain"
            loading="eager"
          />
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
            Find Your Perfect Hire
          </p>
        </div>
      </div>

      {/* Navigation Tabs - Scrollable */}
      <div className="flex-1 overflow-y-auto py-4 px-3 scrollbar-hide">
        <nav className="space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium
                         transition-all duration-200 hover:bg-gradient-to-r hover:from-primary/10 hover:to-highlight/10
                         ${activeTab === tab.id
                  ? 'bg-gradient-to-r from-primary/20 to-highlight/20 text-primary border border-primary/30 ocean-glow-hover'
                  : 'text-text-secondary-light dark:text-text-secondary-dark hover:text-primary'
                }`}
            >
              <span className="text-xl flex-shrink-0">{tab.icon}</span>
              <span className="text-sm font-medium truncate">{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* User Info and actions at bottom - Fixed */}
      <div className="flex-shrink-0 border-t border-border-light dark:border-border-dark p-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gradient-to-r from-primary/20 to-highlight/20 
                         flex items-center justify-center text-sm overflow-hidden border border-primary/30">
            {/* TODO: Get profile picture from user data */}
            👤
          </div>
          <div className="flex-1 min-w-0">
            <span className="block text-sm font-medium text-text-primary-light dark:text-text-primary-dark truncate">
              {userEmail?.split('@')[0]}
            </span>
            <span className="block text-xs text-text-secondary-light dark:text-text-secondary-dark truncate">
              {userEmail}
            </span>
          </div>
        </div>
        <div className="space-y-1">
          <DarkModeToggle />
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium
                     text-text-secondary-light dark:text-text-secondary-dark
                     hover:bg-background-light dark:hover:bg-background-dark
                     transition-all duration-200"
          >
            <span className="text-lg flex-shrink-0">🚪</span>
            <span className="truncate">Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  )
}

function DarkModeToggle() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('theme')
      if (stored) {
        setIsDark(stored === 'dark')
        document.documentElement.classList.toggle('dark', stored === 'dark')
      } else {
        // follow OS preference
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        setIsDark(prefersDark)
        document.documentElement.classList.toggle('dark', prefersDark)
      }
    } catch (e) {
      // ignore
    }
  }, [])

  const toggle = () => {
    const next = !isDark
    setIsDark(next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch (e) { }
    document.documentElement.classList.toggle('dark', next)
  }

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium
                text-text-secondary-light dark:text-text-secondary-dark
                hover:bg-background-light dark:hover:bg-background-dark
                transition-all duration-200"
    >
      <span className="text-lg flex-shrink-0">{isDark ? '🌙' : '☀️'}</span>
      <span className="truncate">{isDark ? 'Dark Mode' : 'Light Mode'}</span>
    </button>
  )
}
