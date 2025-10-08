'use client'

import React, { useState, useEffect } from 'react'
import { Star, MessageSquare, User, Building, PlusSquare, LogOut, Loader2 } from 'lucide-react'
import { useAuthInfo, useLogoutFunction } from '@propelauth/react'
import { useRouter } from 'next/navigation'
import { ToastProvider } from '../components/ToastProvider'
import Navigation from './components/Navigation'
import JobFeed from './components/JobFeed'
import UserProfile from './components/UserProfile'
import CompanyProfile from './components/CompanyProfile'
import JobPosting from './components/JobPosting'
import Chats from './components/Chats'

export default function Dashboard() {
  const authInfo = useAuthInfo()
  const logout = useLogoutFunction()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('feed')
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  
  // Toggle dark mode class on body
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  useEffect(() => {
    if (authInfo.loading) return
    if (!authInfo.isLoggedIn) {
      router.push('/')
    }
  }, [authInfo, router])

  const displayName = (() => {
    if ('user' in authInfo && authInfo.user && typeof authInfo.user.email === 'string') {
      return authInfo.user.email.split('@')[0]
    }
    return 'Voyager'
  })()

  const handleLogout = async () => {
    await logout(true)
    router.push('/')
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'feed': return <JobFeed setActiveTab={setActiveTab} />
      case 'chats': return <Chats />
      case 'profile': return <UserProfile />
      case 'company': return <CompanyProfile />
      case 'post-job': return <JobPosting />
      default: return <JobFeed setActiveTab={setActiveTab} />
    }
  }

  if (authInfo.loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <Loader2 size={64} className="animate-spin text-primary" />
      </div>
    )
  }

  if (!authInfo.isLoggedIn) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl font-bold text-danger mb-4">Logged Out</h1>
        <p className="text-text_secondary-light dark:text-text_secondary-dark">Please refresh the preview to log in again (mocked behavior).</p>
      </div>
    )
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors duration-500 flex font-sans scrollbar-hide">
        {/* Desktop Navigation (Sidebar) */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userEmail={authInfo.user?.email}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
      />

        {/* Main Content Wrapper */}
        <div className={`flex-1 flex flex-col min-h-screen overflow-x-hidden scrollbar-hide transition-all duration-300 ${
          isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-48 xl:pl-56 2xl:pl-60'
        }`}>


      {/* Mobile Navigation Header */}
          <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark shadow-lg">
            <div className="flex items-center justify-between p-3">
              <div className="flex items-center gap-2">
                <img 
                  src="/assets/fyphirelightmode.png" 
                  alt="Fyphire Logo" 
                  className="h-8 w-auto dark:hidden"
          />
          <img
                  src="/assets/fyphiredarkmode.png" 
                  alt="Fyphire Logo" 
                  className="h-8 w-auto hidden dark:block"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full text-danger hover:bg-danger/10 transition-colors"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
            {/* Mobile Tab Bar */}
            <nav className="flex justify-around border-t border-border-light/50 dark:border-border-dark/50 py-1 overflow-x-auto">
              {[
                { id: 'feed', icon: Star, label: 'Feed' },
                { id: 'chats', icon: MessageSquare, label: 'Chats' },
                { id: 'profile', icon: User, label: 'Profile' },
                { id: 'company', icon: Building, label: 'Company' },
                { id: 'post-job', icon: PlusSquare, label: 'Post' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center p-1 sm:p-2 text-xs font-medium transition-colors duration-200 w-1/5
                      ${activeTab === tab.id
                        ? 'text-primary'
                        : 'text-text_secondary-light dark:text-text_secondary-dark hover:text-primary'
                      }`}
                >
                  <tab.icon size={20} className="mb-0.5" />
                  <span className="hidden xs:inline">{tab.label}</span>
                </button>
              ))}
            </nav>
          </header>
          
          {/* Main Hero Section (Desktop/Tablet) */}
          <header className="hidden lg:block flex-shrink-0 pt-6">
            <div className="max-w-6xl mx-auto px-4 lg:px-8">
              <div className="p-6 rounded-2xl shadow-xl bg-primary/10 dark:bg-background-dark border border-primary/20 dark:border-primary/40">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-2xl font-extrabold text-text_primary-light dark:text-text_primary-dark tracking-tight">
                      Welcome back, {displayName} 👋
                    </h2>
                    <p className="mt-1 text-text_secondary-light dark:text-text_secondary-dark max-w-lg">
                      Dive into your next opportunity or manage your talent pipeline with ease.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => setActiveTab('feed')} className="btn-primary-small">
                        <Star size={16} className="mr-1" /> Explore Jobs
                      </button>
                      <button onClick={() => setActiveTab('post-job')} className="btn-secondary-small">
                        <PlusSquare size={16} className="mr-1" /> Post a Job
                      </button>
                    </div>
                  </div>
                </div>
            </div>
          </div>
        </header>

          {/* Main Content Area */}
          <main className="flex-1 pt-[100px] lg:pt-0 pb-4 overflow-y-auto scrollbar-hide">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
              <div className="lg:pt-6">
              {renderContent()}
            </div>
          </div>
        </main>
      </div>
    </div>
    </ToastProvider>
  )
}
