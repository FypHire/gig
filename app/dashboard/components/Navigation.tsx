'use client'

import React, { useState } from 'react'
import { MessageSquare, User, Building, PlusSquare, UserCircle, LogOut, Sun, Moon, Briefcase, X, ChevronRight, Shield, ArrowRightLeft, Settings, Newspaper, Search, Users, BarChart3, LogIn } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'
import { useRedirectFunctions } from '@propelauth/react'
import OrganizationSwitchDropdown from './OrganizationSwitchDropdown'
import UserSearch from './UserSearch'

// Define the colors/sizes outside if possible, but keeping it inline for this example
// Assume:
// Primary: bg-primary, text-black
// Surface: bg-surface-light, dark:bg-surface-dark (Sidebar background)
// Text: text-text_primary-light, dark:text-text_primary-dark

interface NavigationProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  userEmail?: string
  onLogout: () => void
  isDarkMode: boolean
  setIsDarkMode: (isDark: boolean) => void
  isSidebarCollapsed: boolean
  setIsSidebarCollapsed: (collapsed: boolean) => void
  onOpenVerification: () => void
  isAdmin?: boolean
  onViewUser?: (userId: string) => void
}

// Icon mapping utility
const TabIcon = ({ tab, active }: { tab: string; active: boolean }) => {
  const IconComponent = {
    'feed': Search,
    'news-jobs': Newspaper,
    'chats': MessageSquare,
    'profile': User,
    'company': Users,
    'post-job': PlusSquare,
    'professional': BarChart3,
    'admin': Settings,
  }[tab] || Briefcase

  // Class for non-active icons (text_secondary is key here)
  const className = active ? 'text-black' : 'text-text_secondary-light dark:text-text_secondary-dark group-hover:text-primary'

  return <IconComponent size={20} className={className} />
}

export default function Navigation({ activeTab, setActiveTab, userEmail, onLogout, isDarkMode, setIsDarkMode, isSidebarCollapsed, setIsSidebarCollapsed, onOpenVerification, isAdmin = false, onViewUser }: NavigationProps) {
  const { user, isProfessional, switchToProfessional, switchToUser } = useUser()
  const { redirectToLoginPage } = useRedirectFunctions()
  
  // Check if user is logged in
  const isLoggedIn = !!user
  
  // User search state
  const [showUserSearch, setShowUserSearch] = useState(false)

  // Listen for custom event to open verification form
  React.useEffect(() => {
    const handleOpenVerification = () => {
      onOpenVerification()
    }

    window.addEventListener('openProfessionalVerification', handleOpenVerification)
    return () => {
      window.removeEventListener('openProfessionalVerification', handleOpenVerification)
    }
  }, [onOpenVerification])

  const tabs = isProfessional ? [
    { id: 'professional', label: 'Dashboard', icon: 'professional' },
    { id: 'feed', label: 'Job Feed', icon: 'feed' },
    { id: 'post-job', label: 'Post Job', icon: 'post-job' },
    { id: 'news-jobs', label: 'News & Jobs', icon: 'news-jobs' },
    { id: 'chats', label: 'Chats', icon: 'chats' },
    { id: 'company', label: 'Organization', icon: 'company' },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Panel', icon: 'admin' }] : []),
  ] : [
    { id: 'feed', label: 'Job Feed', icon: 'feed' },
    { id: 'news-jobs', label: 'News & Jobs', icon: 'news-jobs' },
    { id: 'chats', label: 'Chats', icon: 'chats' },
    { id: 'profile', label: 'My Profile', icon: 'profile' },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Panel', icon: 'admin' }] : []),
  ]

  const displayName = userEmail ? userEmail.split('@')[0] : 'User'


  return (
    <nav
      className={`fixed left-0 top-0 bottom-0 bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark z-50 hidden lg:flex flex-col shadow-xl transition-all duration-300 ease-in-out overflow-hidden ${isSidebarCollapsed ? 'w-16 p-2' : 'w-60 p-4' // Fixed width for easier transition math
        }`}
    >

      {/* Logo/Branding & Collapse Button Container */}
      {/* Use justify-between to space them out evenly */}
      <div className={`flex items-center transition-all duration-300 mb-6 ${isSidebarCollapsed ? 'p-0 justify-between' : 'p-0 justify-between'}`}>
        {!isSidebarCollapsed ? (
          // === Expanded State ===
          <>
            <div className="flex items-center overflow-hidden">
              <img
                src="/assets/fyphirelightmode.png"
                alt="Fyphire Logo"
                className="h-10 w-auto dark:hidden"
              />
              <img
                src="/assets/fyphiredarkmode.png"
                alt="Fyphire Logo"
                className="h-10 w-auto hidden dark:block"
              />
            </div>
            {/* Collapse Button (Visible when expanded) */}
            <button
              onClick={() => setIsSidebarCollapsed(true)}
              className="p-1.5 rounded-full bg-primary text-black hover:bg-primary/90 transition-colors shadow-sm"
              title="Collapse sidebar"
            >
              <ChevronRight size={18} className="rotate-180" />
            </button>
          </>
        ) : (
          // === Collapsed State: Logo and Arrow Side-by-Side ===
          <div className="flex items-center justify-between w-full">

            {/* ⭐️ Logo Box: Cleaned up for a side-by-side layout ⭐️ */}
            <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
              <img
                src="/assets/minimaliocnFH.png"
                alt="FypHire"
                className="w-100 h-100 object-contain"
              />
            </div>

            {/* ⭐️ EXPAND ARROW: Sits to the right of the logo ⭐️ */}
            <button
              onClick={() => setIsSidebarCollapsed(false)}
              className="p-1 rounded-full text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-surface-dark transition-colors flex-shrink-0"
              title="Expand sidebar"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <ul className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden scrollbar-hide">
        {tabs.map((tab) => (
          <li key={tab.id}>
            <button
              onClick={() => setActiveTab(tab.id)}
              className={`group flex items-center w-full rounded-xl transition-all duration-300 font-medium whitespace-nowrap overflow-hidden ${isSidebarCollapsed ? 'p-2 justify-center' : 'p-3'
                } ${activeTab === tab.id
                  ? 'bg-primary text-black shadow-lg shadow-primary/20 transform'
                  : 'text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-surface-dark'
                }`}
              title={isSidebarCollapsed ? tab.label : undefined}
            >
              <TabIcon tab={tab.icon} active={activeTab === tab.id} />

              {/* Smoother Text Transition */}
              <span
                className={`ml-3 transition-all duration-300 ${isSidebarCollapsed ? 'opacity-0 translate-x-[-10px] hidden' : 'opacity-100 translate-x-0'
                  }`}
              >
                {tab.label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* Search Users Button */}
      {isLoggedIn && (
        <div className="px-3 py-2">
          <button
            onClick={() => setShowUserSearch(true)}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-surface-dark transition-all duration-200 font-medium"
            title={isSidebarCollapsed ? 'Search Users' : undefined}
          >
            <Search size={20} className="text-text_secondary-light dark:text-text_secondary-dark group-hover:text-primary" />
            <span className={`transition-all duration-300 ${isSidebarCollapsed ? 'opacity-0 translate-x-[-10px] hidden' : 'opacity-100 translate-x-0'}`}>
              Search Users
            </span>
          </button>
        </div>
      )}

      {/* User Profile & Controls - Conditional visibility for a cleaner collapse */}
      <div
        className={`border-t border-border-light dark:border-border-dark pt-3 mt-3 transition-all duration-300 overflow-hidden ${isSidebarCollapsed ? 'h-0 opacity-0 p-0' : 'h-auto opacity-100'
          }`}
      >
        <div className="flex items-center gap-3 p-2 min-w-0">
          <UserCircle className="text-accent-light dark:text-accent-dark bg-accent-light/10 dark:bg-transparent p-1 rounded-full flex-shrink-0" size={20} />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark truncate">{displayName}</span>
            <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark truncate">{userEmail}</span>
            {user?.professionalDetails?.status && (
              <span className={`text-xs font-medium truncate ${
                user.professionalDetails.status === 'approved' 
                  ? 'text-green-600 dark:text-green-500' 
                  : user.professionalDetails.status === 'pending'
                  ? 'text-orange-600 dark:text-yellow-500'
                  : 'text-red-600 dark:text-red-500'
              }`}>
                {user.professionalDetails.status === 'approved' && '✓ Professional Verified'}
                {user.professionalDetails.status === 'pending' && '⏳ Verification Pending'}
                {user.professionalDetails.status === 'rejected' && '✗ Verification Rejected'}
              </span>
            )}
          </div>
        </div>

        {/* Organization Switch Dropdown */}
        {!isSidebarCollapsed && (
          <div className="mt-2 px-2">
            <OrganizationSwitchDropdown isSidebarCollapsed={isSidebarCollapsed} />
          </div>
        )}

        {/* Professional Verification Button (for non-professionals) */}
        {!isSidebarCollapsed && !isProfessional && (
          <div className="mt-2 px-2">
            <button
              onClick={() => {
                // Check if user already has approved professional details
                if (user?.professionalDetails?.status === 'approved') {
                  // Directly switch to professional account
                  switchToProfessional()
                } else {
                  // Show verification form
                  onOpenVerification()
                }
              }}
              className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm font-medium transition-colors shadow-sm ${
                user?.professionalDetails?.status === 'approved'
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-primary text-black hover:bg-primary/90'
              }`}
            >
              <ArrowRightLeft size={16} />
              <span>
                {user?.professionalDetails?.status === 'approved' 
                  ? 'Switch to Professional' 
                  : 'Verify Professional Account'
                }
              </span>
            </button>
          </div>
        )}

        {/* Dark/Light Mode Toggle & Logout (Expanded) */}
        <div className="flex items-center justify-between mt-2 px-2">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="flex items-center gap-2 p-2 rounded-lg text-sm font-medium bg-primary text-black hover:bg-primary/90 transition-colors shadow-sm"
          >
            {isDarkMode ? <Sun size={16} className="text-black" /> : <Moon size={16} className="text-black" />}
            <span className="text-black">{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>

          {isLoggedIn ? (
            <button
              onClick={onLogout}
              className="flex items-center gap-2 p-2 rounded-lg text-sm font-medium text-danger hover:bg-danger/10 transition-colors"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          ) : (
            <button
              onClick={() => redirectToLoginPage({ postLoginRedirectUrl: '/dashboard' })}
              className="flex items-center gap-2 p-2 rounded-lg text-sm font-medium bg-primary text-black hover:bg-primary/90 transition-colors"
            >
              <LogIn size={16} />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsed Mode Controls - Always at bottom, visible only when collapsed */}
      <div
        className={`border-t border-border-light dark:border-border-dark pt-4 mt-4 space-y-2 transition-all duration-300 ${isSidebarCollapsed ? 'h-auto opacity-100' : 'h-0 opacity-0 p-0'
          }`}
      >
        {isSidebarCollapsed && (
          <div className="space-y-2">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="w-full flex items-center justify-center p-2 rounded-lg text-sm font-medium bg-primary text-black hover:bg-primary/90 transition-colors shadow-sm"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun size={18} className="text-black" /> : <Moon size={18} className="text-black" />}
            </button>

            {isLoggedIn ? (
              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center p-2 rounded-lg text-sm font-medium text-danger hover:bg-danger/10 transition-colors"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            ) : (
              <button
                onClick={() => redirectToLoginPage({ postLoginRedirectUrl: '/dashboard' })}
                className="w-full flex items-center justify-center p-2 rounded-lg text-sm font-medium bg-primary text-black hover:bg-primary/90 transition-colors"
                title="Login"
              >
                <LogIn size={18} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* User Search Modal */}
      <UserSearch
        isOpen={showUserSearch}
        onClose={() => setShowUserSearch(false)}
        onUserSelect={(userId) => {
          if (onViewUser) {
            onViewUser(userId)
            setActiveTab('profile')
          }
        }}
      />

    </nav>
  )
}