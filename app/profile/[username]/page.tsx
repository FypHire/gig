'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, AlertCircle, LogIn } from 'lucide-react'
import UserProfile from '../../dashboard/components/UserProfile'
import Navigation from '../../dashboard/components/Navigation'
import PublicViewSignupModal from '../../components/PublicViewSignupModal'
import { useUserStore } from '../../stores/userStore'
import { useAuthInfo, useLogoutFunction } from '@propelauth/react'
import { AdminStatus } from '../../utils/admin'

export default function ProfilePage() {
  const params = useParams()
  const router = useRouter()
  const username = params.username as string
  const { user: currentUser } = useUserStore()
  const authInfo = useAuthInfo()
  const logout = useLogoutFunction()
  
  const [profileUserId, setProfileUserId] = useState<string | undefined>(undefined)
  const [profileUserData, setProfileUserData] = useState<any>(null)
  const [isOwnProfile, setIsOwnProfile] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminStatus, setAdminStatus] = useState<AdminStatus>({ isAdmin: false })
  const [showSignupModal, setShowSignupModal] = useState(false)
  const [scrollThreshold, setScrollThreshold] = useState(600) // Show modal after scrolling 600px
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Initialize from localStorage on mount
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme')
      return savedTheme === 'dark' || savedTheme === null // Default to dark if not set
    }
    return true
  })
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [authTimeout, setAuthTimeout] = useState(false)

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

  // Timeout for auth loading - if auth takes more than 3 seconds, assume user is not logged in
  useEffect(() => {
    const timer = setTimeout(() => {
      if (authInfo.loading) {
        console.log('Auth loading timeout - treating as not logged in')
        setAuthTimeout(true)
      }
    }, 3000) // 3 second timeout

    return () => clearTimeout(timer)
  }, [authInfo.loading])

  // Check admin status
  useEffect(() => {
    let isMounted = true

    const checkAdmin = async () => {
      if (!authInfo.loading && ('isLoggedIn' in authInfo && authInfo.isLoggedIn) && 'user' in authInfo && authInfo.user?.email) {
        try {
          // Check if the email is in the admin list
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
  }, [authInfo.loading, 'isLoggedIn' in authInfo ? authInfo.isLoggedIn : false, 'user' in authInfo ? authInfo.user?.email : null])

  useEffect(() => {
    const fetchUserByUsername = async () => {
      if (!username) {
        setError('Username is required')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Fetch user by username
        const response = await fetch(`/api/users/username/${username}`)
        const data = await response.json()

        if (!response.ok) {
          setError(data.error || 'Failed to load profile')
          setLoading(false)
          return
        }

        if (!data.user || !data.user._id) {
          setError('User not found')
          setLoading(false)
          return
        }

        // Check if this is the logged-in user's profile
        const isOwn = !!(currentUser && currentUser._id === data.user._id)
        setIsOwnProfile(isOwn)
        
        // Store user data for public view
        setProfileUserData(data.user)
        
        // If it's not the logged-in user, set the viewing user ID
        // If it IS the logged-in user, leave it undefined to show their own profile
        setProfileUserId(isOwn ? undefined : data.user._id)
        setLoading(false)
      } catch (err) {
        console.error('Error fetching profile:', err)
        setError('Failed to load profile')
        setLoading(false)
      }
    }

    fetchUserByUsername()
  }, [username, currentUser])

  // Scroll detection for public view - show signup modal after scrolling
  useEffect(() => {
    // Only apply scroll detection if not logged in
    const isLoggedIn = !authTimeout && authInfo && 'isLoggedIn' in authInfo && authInfo.isLoggedIn
    if (isLoggedIn) return

    const handleScroll = () => {
      const scrollY = window.scrollY
      if (scrollY > scrollThreshold && !showSignupModal) {
        setShowSignupModal(true)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [authTimeout, authInfo, scrollThreshold, showSignupModal])

  const handleBackClick = () => {
    // Navigate back to feed
    router.push('/dashboard')
  }

  const handleTabChange = (tab: string) => {
    // Navigate to dashboard with the selected tab
    router.push(`/dashboard?tab=${tab}`)
  }

  const handleOpenVerification = () => {
    // Navigate to dashboard to open verification form
    router.push('/dashboard')
    // Dispatch event to open verification form (the dashboard will listen for this)
    setTimeout(() => {
      window.dispatchEvent(new Event('openProfessionalVerification'))
    }, 100)
  }

  const handleViewUser = (userId: string) => {
    // When viewing another user from this profile, we need to navigate to their profile
    // First, we need to fetch their username
    fetch(`/api/users/${userId}/public`)
      .then(res => res.json())
      .then(data => {
        if (data.user && (data.user.username || data.user.email)) {
          const targetUsername = data.user.username || data.user.email.split('@')[0]
          router.push(`/profile/${targetUsername}`)
        }
      })
      .catch(err => {
        console.error('Error fetching user for navigation:', err)
      })
  }

  const handleLogout = async () => {
    try {
      await logout(true)
      router.push('/')
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-primary mx-auto mb-4" />
          <p className="text-text_secondary-light dark:text-text_secondary-dark">
            Loading profile...
          </p>
        </div>
      </div>
    )
  }

  // Wait for auth to finish loading before deciding which view to show
  // But if auth takes too long (authTimeout), treat as not logged in
  if (authInfo.loading && !authTimeout) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-primary mx-auto mb-4" />
          <p className="text-text_secondary-light dark:text-text_secondary-dark">
            Loading...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
            Profile Not Found
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            {error}
          </p>
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg shadow-primary/20"
          >
            <ArrowLeft size={18} />
            Go to Home
          </button>
        </div>
      </div>
    )
  }

  // Check if user is logged in
  // If auth timed out, treat as not logged in
  const isLoggedIn = !authTimeout && authInfo && 'isLoggedIn' in authInfo && authInfo.isLoggedIn

  // If NOT logged in (or auth timed out), show public profile view with sign-in CTAs
  if ((!isLoggedIn || authTimeout) && profileUserData) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark">
        {/* Signup Modal */}
        <PublicViewSignupModal
          isOpen={showSignupModal}
          onClose={() => setShowSignupModal(false)}
          profileName={profileUserData.name || username}
          returnUrl={`/profile/${username}`}
        />

        {/* Header with Sign In CTA */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-lg border-b border-border-light dark:border-border-dark">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/assets/fyphirelightmode.png"
                alt="Fyphire"
                className="h-8 w-auto dark:hidden"
              />
              <img
                src="/assets/fyphiredarkmode.png"
                alt="Fyphire"
                className="h-8 w-auto hidden dark:block"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 text-sm font-medium text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 text-sm font-medium bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
              >
                Join Now
              </button>
            </div>
          </div>
        </header>

        {/* Public Profile Content */}
        <div className="pt-20 px-4">
          <UserProfile
            viewingUserId={profileUserData._id}
            onBackToMyProfile={() => router.push('/')}
            isPublicView={true}
          />
        </div>

        {/* Sticky Bottom CTA */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark shadow-2xl p-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                Want to connect with {profileUserData.name}?
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Join Fyphire to see their full profile and connect
              </p>
            </div>
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg shadow-primary/20"
            >
              <LogIn size={18} />
              Sign Up Free
            </button>
          </div>
        </div>
      </div>
    )
  }

  // If logged in, show full dashboard-integrated view
  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      {/* Navigation Sidebar */}
      <Navigation
        activeTab={isOwnProfile ? "profile" : ""}
        setActiveTab={handleTabChange}
        userEmail={currentUser?.email}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        onOpenVerification={handleOpenVerification}
        isAdmin={isAdmin}
        onViewUser={handleViewUser}
      />

      {/* Profile Content - with left margin for sidebar */}
      <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-60'}`}>
        <UserProfile
          viewingUserId={profileUserId}
          onBackToMyProfile={handleBackClick}
          onViewUser={handleViewUser}
          onOpenProfilePopup={(userId) => {
            // When opening profile popup from here, navigate to that user's profile instead
            handleViewUser(userId)
          }}
        />
      </div>
    </div>
  )
}
