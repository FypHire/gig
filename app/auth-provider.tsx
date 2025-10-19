'use client'

import React from 'react'
import { AuthProvider } from '@propelauth/react'

export function PropelAuthProvider({ children }: { children: React.ReactNode }) {
  const authUrl = process.env.NEXT_PUBLIC_PROPELAUTH_AUTH_URL
  
  // Debug logging to help identify configuration issues
  if (typeof window !== 'undefined') {
    console.log('PropelAuth Configuration:', {
      authUrl,
      hasAuthUrl: !!authUrl,
      isProduction: process.env.NODE_ENV === 'production'
    })
  }
  
  if (!authUrl) {
    console.error('NEXT_PUBLIC_PROPELAUTH_AUTH_URL is not defined!')
    return <div>Authentication configuration error. Please check environment variables.</div>
  }
  
  return (
    <AuthProvider authUrl={authUrl}>
      {children}
    </AuthProvider>
  )
}
