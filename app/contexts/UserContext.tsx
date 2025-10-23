'use client'

import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react'
import { useAuthInfo } from '@propelauth/react'
import { User, ProfessionalDetails, UserRole } from '../types/user'
import { userApi, ApiError } from '../utils/api'

interface UserContextType {
  user: User | null
  userRole: UserRole
  isProfessional: boolean
  isAdmin: boolean
  professionalDetails: ProfessionalDetails | null
  loading: boolean
  switchToProfessional: (professionalDetails?: ProfessionalDetails) => Promise<void>
  switchToUser: () => void
  updateUser: (updates: Partial<User>) => Promise<void>
  refreshUser: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const authInfo = useAuthInfo()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasManuallySwitched, setHasManuallySwitched] = useState(false)
  const [currentAccountType, setCurrentAccountType] = useState<'user' | 'professional' | null>(null)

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

  const switchToUser = () => {
    if (user) {
      setHasManuallySwitched(true)
      setCurrentAccountType('user')
      
      // Save the account type preference to localStorage
      localStorage.setItem(`accountType_${user.email}`, 'user')
      
      setUser({
        ...user,
        isProfessional: false
        // Keep professional details unchanged - don't modify the status
      })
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

  const value: UserContextType = {
    user,
    userRole,
    isProfessional,
    isAdmin,
    professionalDetails,
    loading,
    switchToProfessional,
    switchToUser,
    updateUser,
    refreshUser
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
