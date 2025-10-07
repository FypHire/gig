'use client'

import React, { useEffect, useState } from 'react'
import { useAuthInfo, useLogoutFunction } from '@propelauth/react'
import { useRouter } from 'next/navigation'
import JobFeed from './components/JobFeed'
import UserProfile from './components/UserProfile'
import CompanyProfile from './components/CompanyProfile'
import JobPosting from './components/JobPosting'
import Navigation from './components/Navigation'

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
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!authInfo.isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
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
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 transition-colors duration-300 flex">
      {/* Logo positioned independently at the top-left */}
      <div className="fixed top-0 left-0 z-50 p-4 sm:p-6">
        <img 
          src="/assets/fyphirelight.png" 
          alt="FypHire" 
          className="h-auto w-24 sm:w-32 hidden dark:block"
        />
        <img 
          src="/assets/fyphiredark.png" 
          alt="FypHire" 
          className="h-auto w-24 sm:w-32 block dark:hidden"
        />
      </div>

      <Navigation 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        userEmail={authInfo.user?.email}
        onLogout={handleLogout}
      />

      {/* Main dashboard content area */}
      <div className="flex-1 flex flex-col pl-0 sm:pl-48">
        {/* Hero / landing strip */}
        <header className="relative">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl mt-8">
              <div className="bg-gradient-to-r from-pink-300 via-violet-400 to-indigo-500 dark:from-indigo-900 dark:via-violet-900 dark:to-pink-900 p-6 sm:p-8 rounded-3xl shadow-xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Hey, {displayName} ✨</h2>
                    <p className="mt-2 text-white/90 text-sm sm:text-base max-w-md">Welcome back to your portal — find the best gigs, manage company listings, and post jobs with a few clicks.</p>
                    <div className="mt-3 flex gap-3">
                      <button onClick={() => setActiveTab('feed')} className="inline-flex items-center gap-2 bg-white text-indigo-600 dark:bg-gray-900 dark:text-pink-300 px-3 py-1.5 text-sm rounded-full font-medium shadow hover:scale-105 transform transition">📋 Explore Jobs</button>
                      <button onClick={() => setActiveTab('post-job')} className="inline-flex items-center gap-2 bg-white/20 text-white dark:bg-gray-800 dark:text-violet-200 px-3 py-1.5 text-sm rounded-full border border-white/30 dark:border-violet-900">➕ Post Job</button>
                    </div>
                  </div>

                  <div className="hidden sm:block">
                    <div className="w-32 h-32 rounded-xl bg-white/10 dark:bg-gray-900/30 ring-1 ring-white/20 dark:ring-violet-900 flex items-center justify-center text-3xl text-white">🎯</div>
                  </div>
                </div>
              </div>
              {/* decorative blobs */}
              <div className="pointer-events-none absolute -bottom-8 -left-4 w-48 h-48 bg-pink-200 dark:bg-pink-900 opacity-30 rounded-full blur-3xl"></div>
              <div className="pointer-events-none absolute -top-8 -right-8 w-56 h-56 bg-indigo-300 dark:bg-indigo-900 opacity-25 rounded-full blur-3xl"></div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md rounded-2xl shadow-xl p-6 sm:p-8 transition-colors duration-300">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  )
}
