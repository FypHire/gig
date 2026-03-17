'use client'

import React, { useState, useEffect, useRef, Suspense } from 'react'
import { useDashboardStore } from '../stores/dashboardStore'
import { Star, MessageSquare, User, Building, PlusSquare, LogOut, Loader2, Shield, Settings, LogIn as LoginIcon } from 'lucide-react'
import { useAuthInfo, useLogoutFunction } from '@propelauth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ToastProvider } from '../components/ToastProvider'
import { useUserStore as useUser } from '../stores/userStore'
import { professionalApi } from '../utils/api'
import { AdminStatus } from '../utils/admin'
import { useModalStore as useModal } from '../stores/modalStore'
import { useToast } from '../components/Toaster'
import dynamic from 'next/dynamic'
import Navigation from './components/Navigation'

// Helper to generate URL-friendly slug from name
const generateSlugFromName = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'organization'
}

// Lazy load all heavy components for better performance
const JobFeed = dynamic(() => import('./components/JobFeed'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const UserProfile = dynamic(() => import('./components/UserProfile'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const CompanyProfile = dynamic(() => import('./components/orgProfile'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const JobPosting = dynamic(() => import('./components/JobPosting'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const Chats = dynamic(() => import('./components/Chats'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const ProfessionalDashboard = dynamic(() => import('./components/ProfessionalDashboard'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const ProfessionalVerificationPage = dynamic(() => import('./components/ProfessionalVerificationPage'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const AdminPanel = dynamic(() => import('./components/AdminPanel'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const JobDetailsPage = dynamic(() => import('./components/JobDetailsPage'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const NewsJobs = dynamic(() => import('./components/NewsJobs'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const OnboardingFlow = dynamic(() => import('./components/OnboardingFlow'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const ProfilePopup = dynamic(() => import('./components/ProfilePopup'), {
  loading: () => null, // No loading state for popup
  ssr: false
})

const OrgProfilePopup = dynamic(() => import('./components/OrgProfilePopup'), {
  loading: () => null,
  ssr: false
})

const CoursesTab = dynamic(() => import('./components/CoursesTab'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

const PostDetailView = dynamic(() => import('./components/PostDetailView'), {
  loading: () => (
    <div className="flex items-center justify-center p-12">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  ),
  ssr: false
})

function DashboardContentInner() {
  const authInfo = useAuthInfo()
  const logout = useLogoutFunction()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isProfessional, updateUser, refreshUser, loading: userLoading, currentOrganization } = useUser()
  const { showSuccess, showError } = useModal()
  const { addToast } = useToast()

  const [isAdmin, setIsAdmin] = useState(false)
  const [adminStatus, setAdminStatus] = useState<AdminStatus>({ isAdmin: false })
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Initialize from localStorage on mount
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme')
      return savedTheme === 'dark' || savedTheme === null // Default to dark if not set
    }
    return true
  })
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const hasInitialized = useRef(false)
  const hasCheckedOnboarding = useRef(false)

  const {
    activeTab, selectedJob, selectedPostId, viewingUserId,
    profilePopupUserId, profilePopupOrgId, previousTab, showOnboarding, showVerificationPage,
    setActiveTab, setSelectedJob, setSelectedPostId, setViewingUserId,
    setProfilePopupUserId, setProfilePopupOrgId, setPreviousTab, setShowOnboarding, setShowVerificationPage,
  } = useDashboardStore()
  
  // Track mounted state
  useEffect(() => {
    setIsMounted(true)
    return () => setIsMounted(false)
  }, [])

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

  // Reset initialization flags when user changes
  useEffect(() => {
    hasInitialized.current = false
    hasCheckedOnboarding.current = false
  }, [user?._id])

  // Initialize onboarding status (separate effect to avoid circular dependency)
  useEffect(() => {
    if (userLoading || !user || hasCheckedOnboarding.current) return

    hasCheckedOnboarding.current = true

    // Get user-specific onboarding status from localStorage
    const onboardingKey = `onboardingCompleted_${user._id || user.email}`
    const onboardingCompleted = localStorage.getItem(onboardingKey)

    // If onboarding was explicitly completed for this user, respect that
    if (onboardingCompleted === 'true') {
      setShowOnboarding(false)
      return
    }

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
    // Also show onboarding if user has no createdAt (likely a new user)
    if (isNewUser || !user.createdAt || (hasMinimalData && !portfolioComplete)) {
      setShowOnboarding(true)
    } else if (portfolioComplete) {
      // Mark onboarding as completed once portfolio is complete
      localStorage.setItem(onboardingKey, 'true')
      setShowOnboarding(false)
    } else {
      // Show onboarding if portfolio is incomplete
      setShowOnboarding(true)
    }
  }, [userLoading, user])

  // Initialize active tab from URL parameters or localStorage
  useEffect(() => {
    // Wait until component is mounted and user loading is complete
    if (!isMounted || userLoading || !user || showOnboarding || hasInitialized.current) return

    const tabFromUrl = searchParams.get('tab')
    const editMode = searchParams.get('edit')
    
    // Defer redirects to ensure components are mounted
    const performRedirect = (url: string) => {
      requestAnimationFrame(() => {
        router.push(url)
      })
    }
    
    // If trying to access profile tab, redirect to profile page instead
    if (tabFromUrl === 'profile') {
      const username = (user as any).username || user.email?.split('@')[0] || 'unknown'
      performRedirect(`/profile/${username}`)
      return
    }
    
    // If trying to access company tab WITHOUT edit mode, redirect to organization page instead
    if (tabFromUrl === 'company' && !editMode && currentOrganization) {
      const slug = currentOrganization.slug || generateSlugFromName(currentOrganization.name)
      performRedirect(`/org/${slug}`)
      return
    }
    
    if (tabFromUrl) {
      setActiveTab(tabFromUrl)
      hasInitialized.current = true
    } else {
      // Check localStorage for last visited tab
      const lastTab = localStorage.getItem('lastActiveTab')
      
      // If last tab was profile, redirect to profile page
      if (lastTab === 'profile') {
        const username = (user as any).username || user.email?.split('@')[0] || 'unknown'
        performRedirect(`/profile/${username}`)
        return
      }
      
      // If last tab was company, redirect to organization page (not edit mode from localStorage)
      if (lastTab === 'company' && currentOrganization) {
        const slug = currentOrganization.slug || generateSlugFromName(currentOrganization.name)
        performRedirect(`/org/${slug}`)
        return
      }
      
      if (lastTab) {
        setActiveTab(lastTab)
        hasInitialized.current = true
      } else {
        // Default fallback - set a default tab and save it
        const defaultTab = 'feed'
        setActiveTab(defaultTab)
        localStorage.setItem('lastActiveTab', defaultTab)
        hasInitialized.current = true
      }
    }
  }, [isMounted, searchParams, userLoading, user, showOnboarding, router, currentOrganization])

  // Update URL when active tab changes
  const handleTabChange = (tab: string) => {
    // Don't allow tab changes during onboarding
    if (showOnboarding) {
      return
    }
    
    // If profile tab is selected, navigate to profile page instead
    if (tab === 'profile' && user) {
      const username = (user as any).username || user.email?.split('@')[0] || 'unknown'
      router.push(`/profile/${username}`)
      return
    }
    
    // If company tab is selected, navigate to organization page instead
    if (tab === 'company' && currentOrganization) {
      const slug = currentOrganization.slug || generateSlugFromName(currentOrganization.name)
      router.push(`/org/${slug}`)
      return
    }
    
    setActiveTab(tab)
    // Clear any open job details when switching tabs
    setSelectedJob(null)
    // Clear viewingUserId when navigating to profile via nav (shows own profile)
    if (tab === 'profile') {
      setViewingUserId(undefined)
      setPreviousTab(null)
    }
    // Save to localStorage for persistence
    localStorage.setItem('lastActiveTab', tab)
    // Update URL
    const url = new URL(window.location.href)
    url.searchParams.set('tab', tab)
    window.history.replaceState({}, '', url.toString())
  }

  // Toggle dark mode class on body and save to localStorage
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDarkMode])

  // Redirect non-professional users away from professional-only tabs
  useEffect(() => {
    if (userLoading || showOnboarding) return

    if (!isProfessional && (activeTab === 'company' || activeTab === 'professional')) {
      setActiveTab('feed')
      localStorage.setItem('lastActiveTab', 'feed')
    }
    if (!isAdmin && activeTab === 'admin') {
      setActiveTab('feed')
      localStorage.setItem('lastActiveTab', 'feed')
    }
  }, [isProfessional, isAdmin, activeTab, userLoading, showOnboarding])

  // Clear selected job when tab changes (additional safety)
  useEffect(() => {
    setSelectedJob(null)
  }, [activeTab])

  // Redirect logged-out users to login page
  useEffect(() => {
    if (authInfo.loading || userLoading) return
    if (!('isLoggedIn' in authInfo) || !authInfo.isLoggedIn) {
      router.push('/')
    }
  }, [authInfo.loading, userLoading, 'isLoggedIn' in authInfo ? authInfo.isLoggedIn : false, router])

  // Check admin status when user is logged in
  useEffect(() => {
    let isMounted = true

    const checkAdmin = async () => {
      if (!authInfo.loading && !userLoading && ('isLoggedIn' in authInfo && authInfo.isLoggedIn) && 'user' in authInfo && authInfo.user?.email) {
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
      
      // Take user to edit their organization profile after verification
      setActiveTab('company')
      const url = new URL(window.location.href)
      url.searchParams.set('tab', 'company')
      url.searchParams.set('edit', 'true')
      window.history.replaceState({}, '', url.toString())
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
    // Use user-specific onboarding key
    if (user) {
      const onboardingKey = `onboardingCompleted_${user._id || user.email}`
      localStorage.setItem(onboardingKey, 'true')
    }
    setActiveTab('feed')
    localStorage.setItem('lastActiveTab', 'feed')
    const url = new URL(window.location.href)
    url.searchParams.set('tab', 'feed')
    window.history.replaceState({}, '', url.toString())
  }

  // Loading fallback component for lazy-loaded components
  const LoadingFallback = () => (
    <div className="flex items-center justify-center p-12 min-h-[400px]">
      <div className="text-center">
        <Loader2 size={32} className="animate-spin text-primary mx-auto mb-4" />
        <p className="text-text_secondary-light dark:text-text_secondary-dark">Loading...</p>
      </div>
    </div>
  )

  const renderContent = () => {
    // Remove global login check - let individual components handle their own login requirements

    if (showOnboarding) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <OnboardingFlow onComplete={handleOnboardingComplete} />
        </Suspense>
      )
    }

    if (showVerificationPage) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <ProfessionalVerificationPage
            onBack={() => setShowVerificationPage(false)}
            onSubmit={handleProfessionalVerification}
          />
        </Suspense>
      )
    }

    if (selectedJob) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <JobDetailsPage
            job={selectedJob}
            onBack={() => setSelectedJob(null)}
          />
        </Suspense>
      )
    }

    // Show post detail view if a post is selected
    if (selectedPostId) {
      return (
        <Suspense fallback={<LoadingFallback />}>
          <PostDetailView postId={selectedPostId} onBack={() => setSelectedPostId(null)} />
        </Suspense>
      )
    }

    switch (activeTab) {
      case 'feed':
        return (
          <Suspense fallback={<LoadingFallback />}>
            <JobFeed />
          </Suspense>
        )
      case 'courses':
        return (
          <Suspense fallback={<LoadingFallback />}>
            <CoursesTab />
          </Suspense>
        )
      case 'news-jobs':
        return (
          <Suspense fallback={<LoadingFallback />}>
            <NewsJobs />
          </Suspense>
        )
      case 'chats':
        return (
          <Suspense fallback={<LoadingFallback />}>
            <Chats />
          </Suspense>
        )
      case 'profile':
        // Profile tab now uses dedicated /profile/[username] route
        // Redirect if somehow this case is reached
        if (user) {
          const username = (user as any).username || user.email?.split('@')[0] || 'unknown'
          router.push(`/profile/${username}`)
        }
        return (
          <Suspense fallback={<LoadingFallback />}>
            <div className="flex items-center justify-center p-12">
              <Loader2 size={32} className="animate-spin text-primary" />
            </div>
          </Suspense>
        )
      case 'company':
        if (!isProfessional) {
          // Redirect non-professional users to feed
          handleTabChange('feed')
          return (
            <Suspense fallback={<LoadingFallback />}>
              <JobFeed />
            </Suspense>
          )
        }
        return (
          <Suspense fallback={<LoadingFallback />}>
            <CompanyProfile onPostNewJob={() => handleTabChange('post-job')} />
          </Suspense>
        )
      case 'post-job':
        return (
          <Suspense fallback={<LoadingFallback />}>
            <JobPosting />
          </Suspense>
        )
      case 'professional':
        if (!isProfessional) {
          // Redirect non-professional users to feed
          handleTabChange('feed')
          return (
            <Suspense fallback={<LoadingFallback />}>
              <JobFeed />
            </Suspense>
          )
        }
        return (
          <Suspense fallback={<LoadingFallback />}>
            <ProfessionalDashboard onPostNewJob={() => handleTabChange('post-job')} />
          </Suspense>
        )
      case 'admin':
        if (!isAdmin) {
          // Redirect non-admin users to feed
          setActiveTab('feed')
          return (
            <Suspense fallback={<LoadingFallback />}>
              <JobFeed />
            </Suspense>
          )
        }
        return (
          <Suspense fallback={<LoadingFallback />}>
            <AdminPanel />
          </Suspense>
        )
      default:
        return (
          <Suspense fallback={<LoadingFallback />}>
            <JobFeed />
          </Suspense>
        )
    }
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
        <div className={`flex-1 flex flex-col min-h-screen overflow-x-hidden scrollbar-hide transition-all duration-300 ${showVerificationPage ? 'lg:pl-0' : (isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-48 xl:pl-56 2xl:pl-60')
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

          {/* Compact Welcome Section - Only visible in feed tab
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
          )} */}

          {/* Main Content Area */}
          <main className={`flex-1 pb-4 overflow-y-auto scrollbar-hide ${showVerificationPage ? 'pt-0' : 'pt-[100px] lg:pt-0'}`}>
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
              <div className="lg:pt-6">
                {renderContent()}
              </div>
            </div>
          </main>
        </div>

        {/* User Profile Popup - Lazy loaded */}
        {profilePopupUserId && (
          <Suspense fallback={null}>
            <ProfilePopup
              isOpen={!!profilePopupUserId}
              onClose={() => setProfilePopupUserId(null)}
              userId={profilePopupUserId || ''}
              onViewFullProfile={(userId) => {
                setProfilePopupUserId(null)
                setViewingUserId(userId)
              }}
            />
          </Suspense>
        )}

        {/* Org Profile Popup - Lazy loaded */}
        {profilePopupOrgId && (
          <Suspense fallback={null}>
            <OrgProfilePopup
              isOpen={!!profilePopupOrgId}
              onClose={() => setProfilePopupOrgId(null)}
              orgId={profilePopupOrgId}
            />
          </Suspense>
        )}

        {/* Full Profile Overlay - For viewing other users' profiles */}
        {viewingUserId && (
          <div className="fixed inset-0 z-50 bg-background-light dark:bg-background-dark overflow-y-auto">
            <Suspense fallback={<LoadingFallback />}>
              <UserProfile 
                viewingUserId={viewingUserId} 
                onBackToMyProfile={() => {
                  setViewingUserId(undefined)
                }} 
                onViewUser={(userId) => {
                  setViewingUserId(userId)
                }} 
                onOpenProfilePopup={setProfilePopupUserId} 
              />
            </Suspense>
          </div>
        )}
      </div>
    </ToastProvider>
  )
}

function DashboardContent() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <Loader2 size={64} className="animate-spin text-primary" />
      </div>
    }>
      <DashboardContentInner />
    </Suspense>
  )
}

export default function Dashboard() {
  return <DashboardContent />
}
