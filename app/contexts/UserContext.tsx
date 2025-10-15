'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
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

  // Load user data from backend
  useEffect(() => {
    const loadUser = async () => {
      if (authInfo.loading) return
      
      const isLoggedIn = 'isLoggedIn' in authInfo && !!authInfo.isLoggedIn
      const user = 'user' in authInfo ? authInfo.user : null
      
      if (isLoggedIn && user) {
        try {
          setLoading(true)
          
          // Try to get existing user by email
          try {
            const { user: existingUser } = await userApi.getUserByEmail(user.email)
            setUser(existingUser)
          } catch (error) {
            // User doesn't exist, create new user
            if (error instanceof ApiError && error.status === 404) {
              const newUser = await userApi.createUser({
                name: user.email.split('@')[0],
                email: user.email,
                bio: 'Welcome to the platform!',
                isProfessional: false
              })
              setUser(newUser.user)
            } else {
              console.error('Error loading user:', error)
              // Fallback to basic user data
              setUser({
                _id: user.userId,
                name: user.email.split('@')[0],
                email: user.email,
                bio: 'Welcome to the platform!',
                isProfessional: false,
                createdAt: new Date().toISOString(),
                followers: [],
                following: []
              })
            }
          }
        } catch (error) {
          console.error('Error in loadUser:', error)
          // Fallback to basic user data
          setUser({
            _id: user.userId,
            name: user.email.split('@')[0],
            email: user.email,
            bio: 'Welcome to the platform!',
            isProfessional: false,
            createdAt: new Date().toISOString(),
            followers: [],
            following: []
          })
        }
      } else {
        setUser(null)
        setHasManuallySwitched(false) // Reset on logout
      }
      setLoading(false)
    }

    loadUser()
  }, [authInfo.loading])

  const userRole: UserRole = user?.isProfessional ? 'professional' : 'user'
  const isProfessional = user?.isProfessional || false
  const isAdmin = false // TODO: Implement admin check
  const professionalDetails = user?.professionalDetails || null

  const switchToProfessional = async (professionalDetails?: ProfessionalDetails) => {
    if (professionalDetails && user) {
      try {
        setHasManuallySwitched(true)
        // Update user with professional details
        const updatedUser = await userApi.updateUser(user._id, {
          professionalDetails: {
            ...professionalDetails,
            status: 'pending',
            submittedAt: new Date().toISOString()
          }
        })
        setUser(updatedUser.user)
        console.log('Professional verification submitted:', professionalDetails)
      } catch (error) {
        console.error('Error submitting professional verification:', error)
      }
    }
  }

  const switchToUser = () => {
    if (user) {
      setHasManuallySwitched(true)
      setUser({
        ...user,
        isProfessional: false,
        professionalDetails: user.professionalDetails ? {
          ...user.professionalDetails,
          status: 'pending' // Keep details but mark as pending
        } : undefined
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
