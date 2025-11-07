'use client'

import React, { useState, useEffect } from 'react'
import { Star, MessageSquare, User, Building, PlusSquare, LogOut, Loader2, Shield, Settings, LogIn as LoginIcon } from 'lucide-react'
import { useAuthInfo, useLogoutFunction } from '@propelauth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ToastProvider } from '../components/ToastProvider'
import { UserProvider, useUser } from '../contexts/UserContext'
import { professionalApi } from '../utils/api'
import { AdminStatus } from '../utils/admin'
import { useModal } from '../contexts/ModalContext'
import { useToast } from '../components/Toaster'
import Navigation from './components/Navigation'
import JobFeed from './components/JobFeed'
import UserProfile from './components/UserProfile'
import CompanyProfile from './components/CompanyProfile'
import JobPosting from './components/JobPosting'
import Chats from './components/Chats'
import ProfessionalDashboard from './components/ProfessionalDashboard'
import ProfessionalVerificationPage from './components/ProfessionalVerificationPage'
import AdminPanel from './components/AdminPanel'
import JobDetailsPage from './components/JobDetailsPage'
import NewsJobs from './components/NewsJobs'
import OnboardingFlow from './components/OnboardingFlow'
import ProfilePopup from './components/ProfilePopup'
import SplashScreen from './components/SplashScreen'

function DashboardContent() {
  const authInfo = useAuthInfo()
  const logout = useLogoutFunction()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isProfessional, updateUser, refreshUser, loading: userLoading } = useUser()
  const { showSuccess, showError } = useModal()
  const { addToast } = useToast()
  
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminStatus, setAdminStatus] = useState<AdminStatus>({ isAdmin: false })
  const [activeTab, setActiveTab] = useState('feed')
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [showVerificationPage, setShowVerificationPage] = useState(false)
  const [selectedJob, setSelectedJob] = useState<any>(null)
  const [viewingUserId, setViewingUserId] = useState<string | undefined>(undefined)
  const [profilePopupUserId, setProfilePopupUserId] = useState<string | null>(null)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [showSplashScreen, setShowSplashScreen] = useState(false)
  const [hasShownSplash, setHasShownSplash] = useState(false)
  
  // Check if portfolio is complete (onboarding check)
  const isPortfolioComplete = (user: any) => {
    if (!user) return false
    // Check if user has filled at least basic portfolio fields
    const hasSkills = user.skills && user.skills.length > 0
    const hasEducation = user.education && user.education.length > 0
    const hasExperience = user.experience && user.experience.length > 0
    const hasProjects = user.projects && user.projects.length > 0
    
    // Portfolio is complete if user has at least one of: skills, education, experience, or projects
    return hasSkills || hasEducation || hasExperience || hasProjects
  }

  // Show splash screen after login
  useEffect(() => {
    // Wait for auth and user to be loaded
    if (authInfo.loading || userLoading) return
    
    // Check if user is logged in
    const isLoggedIn = authInfo.isLoggedIn && user
    
    // Check if splash has been shown in this session
    const splashShownInSession = sessionStorage.getItem('splashScreenShown')
    
    console.log('Splash Screen Check:', {
      isLoggedIn,
      splashShownInSession,
      hasShownSplash,
      authLoading: authInfo.loading,
      userLoading
    })
    
    // Show splash for logged-in users who haven't seen it in this session
    if (isLoggedIn && !splashShownInSession && !hasShownSplash) {
      console.log('Showing splash screen')
      setShowSplashScreen(true)
      sessionStorage.setItem('splashScreenShown', 'true')
    }
  }, [authInfo.loading, userLoading, user, authInfo.isLoggedIn, hasShownSplash])

  // Initialize active tab from URL parameters or localStorage
  useEffect(() => {
    // Wait for user loading to complete before setting tab
    if (userLoading || !user) return
    
    // Get onboarding status from localStorage first
    const onboardingCompleted = localStorage.getItem('onboardingCompleted')
    
    // If onboarding was explicitly completed (user clicked "Complete Setup"), respect that
    if (onboardingCompleted === 'true') {
      setShowOnboarding(false)
    } else {
      // Check if user is newly created (within last 5 minutes)
      const isNewUser = user.createdAt && 
        (new Date().getTime() - new Date(user.createdAt).getTime()) < 5 * 60 * 1000
      
      // Check if user has minimal profile data (default bio suggests new user)
      const hasMinimalData = user.bio === 'Welcome to the platform!' || 
        (!user.skills?.length && !user.education?.length && 
         !user.experience?.length && !user.projects?.length)
      
      // Check if portfolio is complete
      const portfolioComplete = isPortfolioComplete(user)
      
      // For new users or users with minimal data, force onboarding
      if (isNewUser || (hasMinimalData && !portfolioComplete)) {
        // Show onboarding for new users or users with incomplete profiles
        setShowOnboarding(true)
        // Don't set tab yet, onboarding will handle navigation
        return
      } else if (portfolioComplete) {
        // Mark onboarding as completed once portfolio is complete
        localStorage.setItem('onboardingCompleted', 'true')
        setShowOnboarding(false)
      } else {
        // Show onboarding if portfolio is incomplete
        setShowOnboarding(true)
        return
      }
    }
    
    // Only set tab if onboarding is not showing
    if (!showOnboarding) {
      const tabFromUrl = searchParams.get('tab')
      if (tabFromUrl) {
        setActiveTab(tabFromUrl)
      } else {
        // Check localStorage for last visited tab
        const lastTab = localStorage.getItem('lastActiveTab')
        if (lastTab) {
          setActiveTab(lastTab)
          // Update URL to reflect the tab from localStorage
          const url = new URL(window.location.href)
          url.searchParams.set('tab', lastTab)
          window.history.replaceState({}, '', url.toString())
        } else {
          // Default fallback - set a default tab and save it
          const defaultTab = 'feed' // This will be overridden by the redirect logic if needed
          setActiveTab(defaultTab)
          localStorage.setItem('lastActiveTab', defaultTab)
          const url = new URL(window.location.href)
          url.searchParams.set('tab', defaultTab)
          window.history.replaceState({}, '', url.toString())
        }
      }
    }
  }, [searchParams, userLoading, user, showOnboarding])

  // Update URL when active tab changes
  const handleTabChange = (tab: string) => {
    // Don't allow tab changes during onboarding
    if (showOnboarding) {
      return
    }
    setActiveTab(tab)
    // Clear any open job details when switching tabs
    setSelectedJob(null)
    // Save to localStorage for persistence
    localStorage.setItem('lastActiveTab', tab)
    // Update URL
    const url = new URL(window.location.href)
    url.searchParams.set('tab', tab)
    window.history.replaceState({}, '', url.toString())
  }

  // Toggle dark mode class on body
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  // Redirect non-professional users away from professional-only tabs
  useEffect(() => {
    if (!isProfessional && (activeTab === 'company' || activeTab === 'professional')) {
      handleTabChange('feed')
    }
    if (!isAdmin && activeTab === 'admin') {
      handleTabChange('feed')
    }
  }, [isProfessional, isAdmin, activeTab])

  // Clear selected job when tab changes (additional safety)
  useEffect(() => {
    setSelectedJob(null)
  }, [activeTab])

  // Don't redirect to home page - let the user see the login state
  // useEffect(() => {
  //   if (authInfo.loading || userLoading) return
  //   if (!('isLoggedIn' in authInfo) || !authInfo.isLoggedIn) {
  //     router.push('/')
  //   }
  // }, [authInfo.loading, userLoading, 'isLoggedIn' in authInfo ? authInfo.isLoggedIn : false, router])

  // Check admin status when user is logged in
  useEffect(() => {
    let isMounted = true
    
    const checkAdmin = async () => {
      if (!authInfo.loading && !userLoading && authInfo.isLoggedIn && 'user' in authInfo && authInfo.user?.email) {
        try {
          // Use a simple approach - check if the email is in a known admin list
          // This avoids the internal API call issue
          const adminEmails = [
            'j.karthikeya2004@gmail.com',
            'vishalengineer14@gmail.com'
          ]
          
          const isAdminUser = adminEmails.includes(authInfo.user.email.toLowerCase())
          
          if (isMounted) {
            setIsAdmin(isAdminUser)
            setAdminStatus({
              isAdmin: isAdminUser,
              permissions: isAdminUser ? ['verify_professionals', 'manage_users', 'manage_posts', 'view_analytics'] : [],
              email: authInfo.user.email
            })
          }
        } catch (error) {
          if (isMounted) {
            console.error('Error checking admin status:', error)
            setIsAdmin(false)
          }
        }
      }
    }

    checkAdmin()
    
    return () => {
      isMounted = false
    }
  }, [authInfo.loading, userLoading, 'isLoggedIn' in authInfo ? authInfo.isLoggedIn : false, 'user' in authInfo ? authInfo.user?.email : null])

  const displayName = (() => {
    if ('user' in authInfo && authInfo.user && typeof authInfo.user.email === 'string') {
      return authInfo.user.email.split('@')[0]
    }
    return 'Voyager'
  })()

  const handleLogout = async () => {
    await logout(true)
    // Stay on the same dashboard page after logout
    // The user state will be cleared and UI will update accordingly
  }

  const handleProfessionalVerification = async (details: any) => {
    if (!user) {
      alert('Please log in to submit verification')
      return
    }
    
    console.log('=== PROFESSIONAL VERIFICATION FRONTEND ===')
    console.log('User object:', user)
    console.log('User _id:', user._id)
    console.log('User authId:', user.authId)
    console.log('Details:', details)
    
    try {
      // Submit verification to API
      await professionalApi.submitVerification(user._id, details)
      
      // Update user context with professional details
      await updateUser({
        isProfessional: false, // Still false until approved
        professionalDetails: details
      })
      // Pull fresh user object from backend to ensure consistency
      await refreshUser()
      
      showSuccess('Verification submitted successfully! You will be notified once approved.')
      addToast({
        type: 'success',
        title: 'Verification Submitted',
        message: 'Your professional verification has been submitted successfully.'
      })
      setShowVerificationPage(false)
      // Take the user to Organization page to view saved details
      handleTabChange('company')
    } catch (error) {
      console.error('Error submitting verification:', error)
      showError('Failed to submit verification. Please try again.')
      addToast({
        type: 'error',
        title: 'Verification Failed',
        message: 'There was an error submitting your verification. Please try again.'
      })
    }
  }

  const handleOnboardingComplete = () => {
    setShowOnboarding(false)
    localStorage.setItem('onboardingCompleted', 'true')
    setActiveTab('feed')
    localStorage.setItem('lastActiveTab', 'feed')
    const url = new URL(window.location.href)
    url.searchParams.set('tab', 'feed')
    window.history.replaceState({}, '', url.toString())
  }

  const renderContent = () => {
    // Remove global login check - let individual components handle their own login requirements

    if (showOnboarding) {
      return <OnboardingFlow onComplete={handleOnboardingComplete} />
    }

    if (showVerificationPage) {
      return (
        <ProfessionalVerificationPage
          onBack={() => setShowVerificationPage(false)}
          onSubmit={handleProfessionalVerification}
        />
      )
    }

    if (selectedJob) {
      return (
        <JobDetailsPage
          job={selectedJob}
          onBack={() => setSelectedJob(null)}
        />
      )
    }

    switch (activeTab) {
      case 'feed': return <JobFeed setActiveTab={handleTabChange} onJobClick={setSelectedJob} onOpenProfilePopup={setProfilePopupUserId} />
      case 'news-jobs': return <NewsJobs />
      case 'chats': return <Chats />
      case 'profile': return <UserProfile viewingUserId={viewingUserId} onBackToMyProfile={() => setViewingUserId(undefined)} onViewUser={setViewingUserId} onOpenProfilePopup={setProfilePopupUserId} />
      case 'company': 
        if (!isProfessional) {
          // Redirect non-professional users to feed
          handleTabChange('feed')
          return <JobFeed setActiveTab={handleTabChange} onJobClick={setSelectedJob} />
        }
        return <CompanyProfile onPostNewJob={() => handleTabChange('post-job')} />
      case 'post-job': return <JobPosting />
      case 'professional': 
        if (!isProfessional) {
          // Redirect non-professional users to feed
          handleTabChange('feed')
          return <JobFeed setActiveTab={handleTabChange} onJobClick={setSelectedJob} />
        }
        return <ProfessionalDashboard onPostNewJob={() => handleTabChange('post-job')} />
      case 'admin':
        if (!isAdmin) {
          // Redirect non-admin users to feed
          setActiveTab('feed')
          return <JobFeed setActiveTab={setActiveTab} onJobClick={setSelectedJob} />
        }
        return <AdminPanel />
      default: return <JobFeed setActiveTab={setActiveTab} onJobClick={setSelectedJob} />
    }
  }

  // Show splash screen if needed
  if (showSplashScreen) {
    return (
      <SplashScreen 
        onComplete={() => {
          setShowSplashScreen(false)
          setHasShownSplash(true)
        }}
        minDuration={2000}
      />
    )
  }

  if (authInfo.loading || userLoading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <Loader2 size={64} className="animate-spin text-primary" />
      </div>
    )
  }

  // Remove the redirect for logged-out users - let them stay on dashboard
  // The renderContent function will handle showing appropriate content

  return (
    <ToastProvider>
      <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors duration-500 flex font-sans scrollbar-hide">
        {/* Desktop Navigation (Sidebar) */}
      {!showVerificationPage && (
        <Navigation
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          userEmail={authInfo.user?.email}
          onLogout={handleLogout}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          onOpenVerification={() => setShowVerificationPage(true)}
          isAdmin={isAdmin}
          onViewUser={setViewingUserId}
        />
      )}

        {/* Main Content Wrapper */}
        <div className={`flex-1 flex flex-col min-h-screen overflow-x-hidden scrollbar-hide transition-all duration-300 ${
          showVerificationPage ? 'lg:pl-0' : (isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-48 xl:pl-56 2xl:pl-60')
        }`}>


      {/* Mobile Navigation Header */}
          {!showVerificationPage && (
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
                {('isLoggedIn' in authInfo && authInfo.isLoggedIn) ? (
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-full text-danger hover:bg-danger/10 transition-colors"
                  >
                    <LogOut size={20} />
                  </button>
                ) : (
                  <button
                    onClick={() => window.location.href = '/'}
                    className="p-2 rounded-full bg-primary text-black hover:bg-primary/90 transition-colors"
                  >
                    <LoginIcon size={20} />
                  </button>
                )}
              </div>
            </div>
            {/* Mobile Tab Bar */}
            <nav className="flex justify-around border-t border-border-light/50 dark:border-border-dark/50 py-1 overflow-x-auto">
              {[
                { id: 'feed', icon: Star, label: 'Feed' },
                { id: 'chats', icon: MessageSquare, label: 'Chats' },
                { id: 'profile', icon: User, label: 'Profile' },
                ...(isProfessional ? [{ id: 'company', icon: Building, label: 'Company' }] : []),
                ...(isProfessional ? [{ id: 'post-job', icon: PlusSquare, label: 'Post' }] : []),
                ...(isProfessional ? [{ id: 'professional', icon: Shield, label: 'Dashboard' }] : []),
                ...(isAdmin ? [{ id: 'admin', icon: Settings, label: 'Admin' }] : []),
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
          )}
          
          {/* Compact Welcome Section - Only visible in feed tab */}
          {!showVerificationPage && !selectedJob && activeTab === 'feed' && (
            <header className="hidden lg:block flex-shrink-0 pt-4">
              <div className="max-w-6xl mx-auto px-4 lg:px-8">
                <div className="p-3 rounded-xl bg-primary/5 dark:bg-background-dark border border-primary/10 dark:border-primary/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">👋</div>
                      <div>
                        <h2 className="text-base font-bold text-text_primary-light dark:text-text_primary-dark">
                          Welcome back, {displayName}
                        </h2>
                        <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                          Discover opportunities and connect with talent
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </header>
          )}

          {/* Main Content Area */}
          <main className={`flex-1 pb-4 overflow-y-auto scrollbar-hide ${showVerificationPage ? 'pt-0' : 'pt-[100px] lg:pt-0'}`}>
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
              <div className="lg:pt-6">
              {renderContent()}
            </div>
          </div>
        </main>
      </div>

      {/* Profile Popup */}
      <ProfilePopup
        isOpen={!!profilePopupUserId}
        onClose={() => setProfilePopupUserId(null)}
        userId={profilePopupUserId || ''}
        onViewFullProfile={(userId) => {
          setViewingUserId(userId)
          setActiveTab('profile')
        }}
      />
    </div>
    </ToastProvider>
  )
}

export default function Dashboard() {
  return (
    <UserProvider>
      <DashboardContent />
    </UserProvider>
  )
}
