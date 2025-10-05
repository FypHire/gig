'use client'

import React from 'react'
import { AuthProvider } from '@propelauth/react'

export function PropelAuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider
      authUrl={process.env.NEXT_PUBLIC_PROPELAUTH_AUTH_URL!}
    >
      {children}
    </AuthProvider>
  )
}
