'use client'

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef, ReactNode } from 'react'
import { useAuthInfo } from '@propelauth/react'
import { User, ProfessionalDetails, UserRole, Organization } from '../types/user'
import { userApi, ApiError } from '../utils/api'

interface UserContextType {
  user: User | null
  userRole: UserRole
  isProfessional: boolean
  isAdmin: boolean
  professionalDetails: ProfessionalDetails | null
  loading: boolean
  organizations: Organization[]
  currentOrganization: Organization | null
  switchToProfessional: (professionalDetails?: ProfessionalDetails) => Promise<void>
  switchToUser: () => Promise<void>
  switchToOrganization: (orgId: string) => Promise<void>
  updateUser: (updates: Partial<User>) => Promise<void>
  refreshUser: () => Promise<void>
  refreshOrganizations: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const authInfo = useAuthInfo()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasManuallySwitched, setHasManuallySwitched] = useState(false)
  const [currentAccountType, setCurrentAccountType] = useState<'user' | 'professional' | null>(null)
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [currentOrganization, setCurrentOrganization] = useState<Organization | null>(null)
  const isRefreshingOrgs = useRef(false)
  const hasLoadedOrgs = useRef(false)

  // Memoize auth info to prevent infinite loops
  const memoizedAuthInfo = useMemo(() => {
    const isLoggedIn = 'isLoggedIn' in authInfo ? authInfo.isLoggedIn : false
    const user = 'user' in authInfo ? authInfo.user : null
    
    return {
      loading: authInfo.loading,
      isLoggedIn,
      user
    }
  }, [authInfo.loading, 'isLoggedIn' in authInfo ? authInfo.isLoggedIn : false, 'user' in authInfo ? authInfo.user?.email : null])

  // Load user data from backend
  useEffect(() => {
    const loadUser = async () => {
      if (memoizedAuthInfo.loading) return
      
      if (memoizedAuthInfo.isLoggedIn && memoizedAuthInfo.user) {
        try {
          setLoading(true)
          
          // Try to get existing user by email
          try {
            const { user: existingUser } = await userApi.getUserByEmail(memoizedAuthInfo.user.email)
            
            // Check if user has manually switched account type (stored in localStorage)
            const savedAccountType = localStorage.getItem(`accountType_${existingUser.email}`)
            const shouldBeProfessional = savedAccountType === 'professional' ? true : 
                                       savedAccountType === 'user' ? false : 
                                       existingUser.isProfessional
            
            // Apply the current account type preference
            const userWithCurrentType = {
              ...existingUser,
              isProfessional: shouldBeProfessional
            }
            
            setUser(userWithCurrentType)
            setCurrentAccountType(shouldBeProfessional ? 'professional' : 'user')
            hasLoadedOrgs.current = false // Reset to allow loading orgs for this user
          } catch (error) {
            // User doesn't exist, create new user
            if (error instanceof ApiError && error.status === 404) {
              const newUser = await userApi.createUser({
                authId: memoizedAuthInfo.user.userId,
                name: memoizedAuthInfo.user.email.split('@')[0],
                email: memoizedAuthInfo.user.email,
                bio: 'Welcome to the platform!',
                isProfessional: false
              })
              setUser(newUser.user)
              setCurrentAccountType('user')
              hasLoadedOrgs.current = false // Reset to allow loading orgs for this user
            } else {
              console.error('Error loading user:', error)
              // Fallback to basic user data
              setUser({
                _id: memoizedAuthInfo.user.userId,
                authId: memoizedAuthInfo.user.userId,
                name: memoizedAuthInfo.user.email.split('@')[0],
                email: memoizedAuthInfo.user.email,
                bio: 'Welcome to the platform!',
                isProfessional: false,
                createdAt: new Date().toISOString(),
                followers: [],
                following: []
              })
              setCurrentAccountType('user')
            }
          }
        } catch (error) {
          console.error('Error in loadUser:', error)
          // Fallback to basic user data
          setUser({
            _id: memoizedAuthInfo.user.userId,
            authId: memoizedAuthInfo.user.userId,
            name: memoizedAuthInfo.user.email.split('@')[0],
            email: memoizedAuthInfo.user.email,
            bio: 'Welcome to the platform!',
            isProfessional: false,
            createdAt: new Date().toISOString(),
            followers: [],
            following: []
          })
          setCurrentAccountType('user')
        }
      } else {
        setUser(null)
        setHasManuallySwitched(false) // Reset on logout
        setCurrentAccountType(null)
        hasLoadedOrgs.current = false // Reset org loading flag on logout
        setOrganizations([])
        setCurrentOrganization(null)
      }
      setLoading(false)
    }

    loadUser()
  }, [memoizedAuthInfo.loading, memoizedAuthInfo.isLoggedIn, memoizedAuthInfo.user?.email])

  const userRole: UserRole = user?.isProfessional ? 'professional' : 'user'
  const isProfessional = user?.isProfessional || false
  const isAdmin = false // TODO: Implement admin check
  const professionalDetails = user?.professionalDetails || null

  const switchToProfessional = async (professionalDetails?: ProfessionalDetails) => {
    if (user) {
      try {
        setHasManuallySwitched(true)
        setCurrentAccountType('professional')
        
        // Save the account type preference to localStorage
        localStorage.setItem(`accountType_${user.email}`, 'professional')
        
        // Check if user already has approved professional details
        if (user.professionalDetails?.status === 'approved') {
          // User is already approved, directly switch to professional account
          setUser({
            ...user,
            isProfessional: true
          })
          console.log('Switched to professional account (already approved)')
          return
        }
        
        // If professional details are provided, submit for verification
        if (professionalDetails) {
          const updatedUser = await userApi.updateUser(user._id, {
            professionalDetails: {
              ...professionalDetails,
              status: 'pending',
              submittedAt: new Date().toISOString()
            }
          })
          setUser(updatedUser.user)
          console.log('Professional verification submitted:', professionalDetails)
        }
      } catch (error) {
        console.error('Error switching to professional account:', error)
      }
    }
  }

  const switchToUser = async () => {
    if (user) {
      setHasManuallySwitched(true)
      setCurrentAccountType('user')
      
      // Clear current organization when switching to user account
      setCurrentOrganization(null)
      if (user.email) {
        localStorage.removeItem(`currentOrg_${user.email}`)
      }
      
      // Save the account type preference to localStorage
      localStorage.setItem(`accountType_${user.email}`, 'user')
      
      // Refresh user data from backend to ensure we have the latest information
      try {
        const { user: refreshedUser } = await userApi.getUserById(user._id)
        setUser({
          ...refreshedUser,
          isProfessional: false
          // Keep professional details unchanged - don't modify the status
        })
      } catch (error) {
        console.error('Error refreshing user data when switching to user account:', error)
        // Fallback to local update if refresh fails
        setUser({
          ...user,
          isProfessional: false
        })
      }
    }
  }

  const updateUser = async (updates: Partial<User>) => {
    if (user) {
      try {
        const updatedUser = await userApi.updateUser(user._id, updates)
        setUser(updatedUser.user)
      } catch (error) {
        console.error('Error updating user:', error)
        // Fallback to local update
        setUser({ ...user, ...updates })
      }
    }
  }

  const refreshUser = async () => {
    if (user) {
      try {
        const { user: refreshedUser } = await userApi.getUserById(user._id)
        setUser(refreshedUser)
      } catch (error) {
        console.error('Error refreshing user:', error)
      }
    }
  }

  const refreshOrganizations = useCallback(async () => {
    if (!user || isRefreshingOrgs.current) return
    
    isRefreshingOrgs.current = true
    try {
      const response = await fetch(`/api/organizations/user-orgs?userId=${user._id}`)
      if (response.ok) {
        const data = await response.json()
        setOrganizations(data.organizations || [])
        hasLoadedOrgs.current = true
        
        // Set current organization if not already set (using functional update to avoid dependency)
        setCurrentOrganization(prev => {
          if (prev || !data.organizations?.length) return prev
          // Try to find the user's owned organization first
          const ownedOrg = data.organizations.find((org: Organization) => org.isOwner)
          return ownedOrg || data.organizations[0]
        })
      } else {
        console.error('Failed to fetch organizations:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Error refreshing organizations:', error)
    } finally {
      isRefreshingOrgs.current = false
    }
  }, [user?._id])
  
  // Load organizations when user is set (only once)
  useEffect(() => {
    if (user && !hasLoadedOrgs.current && !isRefreshingOrgs.current) {
      refreshOrganizations()
    }
  }, [user?._id, refreshOrganizations])

  const switchToOrganization = async (orgId: string) => {
    const org = organizations.find(o => o.orgId === orgId)
    if (org) {
      setCurrentOrganization(org)
      // Save the current organization preference to localStorage
      if (user) {
        localStorage.setItem(`currentOrg_${user.email}`, orgId)
      }
    }
  }

  const value: UserContextType = {
    user,
    userRole,
    isProfessional,
    isAdmin,
    professionalDetails,
    loading,
    organizations,
    currentOrganization,
    switchToProfessional,
    switchToUser,
    switchToOrganization,
    updateUser,
    refreshUser,
    refreshOrganizations
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}
