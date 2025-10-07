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
    { id: 'feed', name: 'Job Feed', icon: '📋' },
    { id: 'profile', name: 'My Profile', icon: '👤' },
    { id: 'company', name: 'Company', icon: '🏢' },
    { id: 'post-job', name: 'Post Job', icon: '➕' },
  ]

  return (
    <aside className="fixed left-0 top-0 h-screen w-28 sm:w-44 flex flex-col z-40 bg-white dark:bg-gray-900 border-r-4 border-primary-500 dark:border-pink-400 shadow-2xl pt-28">
      {/* Navigation Tabs - spaced vertically */}
      <div className="flex-1 flex flex-col items-center gap-4 py-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1.5 px-3 py-3 rounded-2xl text-base font-bold transition-all duration-200 shadow-md hover:scale-105 hover:bg-primary-100 dark:hover:bg-gray-800 ${
              activeTab === tab.id
                ? 'bg-primary-100 dark:bg-gray-800 text-primary-700 dark:text-pink-300 ring-2 ring-primary-500 dark:ring-pink-400'
                : 'text-gray-500 dark:text-gray-300'
            }`}
          >
            <span className="text-3xl">{tab.icon}</span>
            <span className="text-sm sm:text-base font-semibold">{tab.name}</span>
          </button>
        ))}
      </div>

      {/* User Info and actions at bottom */}
      <div className="pb-6 flex flex-col items-center gap-2">
        <span className="text-xs text-gray-500 dark:text-gray-400 break-words text-center max-w-[7rem]">{userEmail}</span>
        <DarkModeToggle />
        <button
          onClick={onLogout}
          className="btn-secondary text-xs sm:text-sm w-full px-4 mt-1"
        >
          Sign Out
        </button>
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
    } catch (e) {}
    document.documentElement.classList.toggle('dark', next)
  }

  return (
    <button onClick={toggle} aria-label="Toggle dark mode" className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition">
      {isDark ? <span className="text-xl">🌙</span> : <span className="text-xl">☀️</span>}
    </button>
  )
}
