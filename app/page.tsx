'use client'

import { useAuthInfo } from '@propelauth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import AuthForm from './components/AuthForm'

export default function Home() {
  const authInfo = useAuthInfo()
  const router = useRouter()
  const isLoggedIn = 'isLoggedIn' in authInfo && !!authInfo.isLoggedIn

  useEffect(() => {
    if (isLoggedIn) {
      router.push('/dashboard')
    }
  }, [isLoggedIn, router])

  if (isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Welcome to Our App
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your account or create a new one
          </p>
        </div>
        <AuthForm />
      </div>
    </div>
  )
}
