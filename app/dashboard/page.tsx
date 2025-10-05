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
    <div className="min-h-screen bg-gray-50">
      <Navigation 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        userEmail={authInfo.user?.email}
        onLogout={handleLogout}
      />
      
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {renderContent()}
      </main>
    </div>
  )
}
