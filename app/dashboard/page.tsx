'use client'

import React, { useEffect, useState } from 'react'
import { useAuthInfo, useLogoutFunction } from '@propelauth/react'
import { useRouter } from 'next/navigation'
import JobFeed from './components/JobFeed'
import UserProfile from './components/UserProfile'
import CompanyProfile from './components/CompanyProfile'
import JobPosting from './components/JobPosting'
import Navigation from './components/Navigation'
import Chats from './components/Chats'

export default function Dashboard() {
  const authInfo = useAuthInfo()
  const logout = useLogoutFunction()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('feed')
  const displayName = (() => {
    if ('user' in authInfo && authInfo.user && typeof authInfo.user.email === 'string') {
      return authInfo.user.email.split('@')[0]
    }
    return 'Friend'
  })()

  useEffect(() => {
    if (authInfo.loading) return
    if (!authInfo.isLoggedIn) {
      router.push('/')
    }
  }, [authInfo, router])

  if (authInfo.loading) {
    return (
      <div className="min-h-screen bg-ocean-subtle dark:bg-ocean-subtle-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-4 border-primary/20 border-t-primary ocean-glow ocean-pulse"></div>
      </div>
    )
  }

  if (!authInfo.isLoggedIn) {
    return (
      <div className="min-h-screen bg-ocean-subtle dark:bg-ocean-subtle-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-4 border-primary/20 border-t-primary ocean-glow ocean-pulse"></div>
      </div>
    )
  }

  const handleLogout = async () => {
    await logout(true)
    router.push('/')
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'feed':
        return <JobFeed />
      case 'chats':
        return <Chats />
      case 'profile':
        return <UserProfile />
      case 'company':
        return <CompanyProfile />
      case 'post-job':
        return <JobPosting />
      default:
        return <JobFeed />
    }
  }

  return (
    <div className="min-h-screen bg-ocean-subtle dark:bg-ocean-subtle-dark transition-all duration-300 flex">
      <Navigation 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        userEmail={authInfo.user?.email}
        onLogout={handleLogout}
      />

      {/* Mobile Navigation Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark">
        <div className="flex items-center justify-between p-3 gap-2">
          <img 
            src="/assets/fyphiredarkmode.png" 
            alt="FypHire Logo" 
            className="h-10 sm:h-12 w-auto block dark:hidden object-contain"
            loading="eager"
          />
          <img 
            src="/assets/fyphirelightmode.png" 
            alt="FypHire Logo" 
            className="h-10 sm:h-12 w-auto hidden dark:block object-contain"
            loading="eager"
          />
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Mobile tab indicators */}
            <div className="flex gap-0.5 sm:gap-1">
              {[
                { id: 'feed', icon: '📋' },
                { id: 'chats', icon: '💬' },
                { id: 'profile', icon: '👤' },
                { id: 'company', icon: '🏢' },
                { id: 'post-job', icon: '➕' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`p-1.5 sm:p-2 rounded-lg text-base sm:text-lg transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-teal-gradient text-white shadow-lg ocean-glow'
                      : 'text-text-secondary-light dark:text-text-secondary-dark hover:bg-gradient-to-r hover:from-primary/10 hover:to-highlight/10'
                  }`}
                >
                  {tab.icon}
                </button>
              ))}
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 sm:p-2 rounded-lg text-base sm:text-lg text-text-secondary-light dark:text-text-secondary-dark hover:bg-background-light dark:hover:bg-background-dark transition-all duration-200"
            >
              🚪
            </button>
          </div>
        </div>
      </div>

      {/* Main dashboard content area */}
      <div className="flex-1 flex flex-col pl-0 lg:pl-60 pt-14 sm:pt-16 lg:pt-0 min-h-screen overflow-x-hidden">
        {/* Hero / landing strip */}
        <header className="relative flex-shrink-0">
          <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-xl sm:rounded-2xl mt-4 sm:mt-6">
              <div className="bg-ocean-hero dark:bg-ocean-hero-dark p-3 sm:p-4 md:p-6 rounded-xl sm:rounded-2xl shadow-xl ocean-glow">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white tracking-tight">Hey, {displayName} 🌊</h2>
                    <p className="mt-1 text-white/90 text-xs sm:text-sm max-w-md">Welcome back to your ocean portal — dive into amazing opportunities, manage listings, and ride the wave of success!</p>
                    <div className="mt-2 sm:mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                      <button onClick={() => setActiveTab('feed')} className="inline-flex items-center gap-1 sm:gap-2 bg-white/90 text-primary px-2 sm:px-3 py-1 sm:py-1.5 text-xs rounded-full font-medium shadow-lg hover:scale-105 transform transition hover:bg-white">🌊 <span className="hidden xs:inline">Explore</span> Jobs</button>
                      <button onClick={() => setActiveTab('post-job')} className="inline-flex items-center gap-1 sm:gap-2 bg-white/20 text-white px-2 sm:px-3 py-1 sm:py-1.5 text-xs rounded-full border border-white/30 hover:bg-white/30 transition-all duration-200">➕ Post Job</button>
                    </div>
                  </div>

                  <div className="hidden md:block flex-shrink-0">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20 flex items-center justify-center text-xl md:text-2xl text-white ocean-pulse">🎯</div>
                  </div>
                </div>
              </div>
              {/* Ocean decorative elements */}
              <div className="pointer-events-none absolute -bottom-4 -left-2 w-32 h-32 bg-primary/20 rounded-full blur-2xl"></div>
              <div className="pointer-events-none absolute -top-4 -right-4 w-36 h-36 bg-accent/20 rounded-full blur-2xl"></div>
              <div className="pointer-events-none absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-highlight/10 rounded-full blur-3xl"></div>
            </div>
          </div>
        </header>

        <main className="flex-1 py-3 sm:py-4 md:py-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
            <div className="bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 overflow-hidden transition-colors duration-300">
              {renderContent()}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
