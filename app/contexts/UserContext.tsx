'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useAuthInfo } from '@propelauth/react'
import { User, ProfessionalDetails, UserRole } from '../types/user'

interface UserContextType {
  user: User | null
  userRole: UserRole
  isProfessional: boolean
  isAdmin: boolean
  professionalDetails: ProfessionalDetails | null
  loading: boolean
  switchToProfessional: () => void
  switchToUser: () => void
  updateUser: (updates: Partial<User>) => void
  refreshUser: () => Promise<void>
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const authInfo = useAuthInfo()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasManuallySwitched, setHasManuallySwitched] = useState(false)

  // Mock user data for now - in production, this would come from your backend
  useEffect(() => {
    if (authInfo.loading) return
    
    if (authInfo.isLoggedIn && authInfo.user) {
      // Only set initial user data if not manually switched
      if (!hasManuallySwitched) {
        const mockUser: User = {
          _id: authInfo.user.userId,
          name: authInfo.user.email.split('@')[0],
          email: authInfo.user.email,
          bio: 'Frontend developer passionate about creating amazing user experiences',
          isProfessional: true, // Temporarily set to true for testing
          professionalDetails: {
            companyName: 'TechStartup Inc',
            companyWebsite: 'https://techstartup.com',
            designation: 'CTO',
            companyEmail: 'test@techstartup.com',
            proofLink: 'https://linkedin.com/company/techstartup',
            status: 'approved',
            submittedAt: new Date().toISOString(),
            reviewedAt: new Date().toISOString()
          },
          createdAt: new Date().toISOString(),
          followers: [],
          following: []
        }
        
        setUser(mockUser)
      }
    } else {
      setUser(null)
      setHasManuallySwitched(false) // Reset on logout
    }
    setLoading(false)
  }, [authInfo, hasManuallySwitched])

  const userRole: UserRole = user?.isProfessional ? 'professional' : 'user'
  const isProfessional = user?.isProfessional || false
  const isAdmin = false // TODO: Implement admin check
  const professionalDetails = user?.professionalDetails || null

  const switchToProfessional = (professionalDetails?: ProfessionalDetails) => {
    if (professionalDetails) {
      setHasManuallySwitched(true)
      // Update user with professional details
      updateUser({
        isProfessional: false, // Still false until approved
        professionalDetails: professionalDetails
      })
    }
    console.log('Professional verification submitted:', professionalDetails)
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

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updates })
    }
  }

  const refreshUser = async () => {
    // TODO: Implement API call to refresh user data
    console.log('Refreshing user data')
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
