'use client'

import { useAuthInfo, useLogoutFunction } from '@propelauth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function Dashboard() {
  const authInfo = useAuthInfo()
  const logout = useLogoutFunction()
  const router = useRouter()

  useEffect(() => {
    if (!authInfo.isLoggedIn) {
      router.push('/')
    }
  }, [authInfo.isLoggedIn, router])

  if (!authInfo.isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {authInfo.user?.email}
              </span>
              <button
                onClick={handleLogout}
                className="btn-secondary"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                🎉 Welcome to your Dashboard!
              </h2>
              <p className="text-gray-600 mb-6">
                You have successfully authenticated with Propel Auth.
              </p>
              
              {/* User Info Card */}
              <div className="bg-white rounded-lg shadow-md p-6 max-w-md mx-auto">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">User Information</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div>
                    <span className="font-medium">Email:</span> {authInfo.user?.email}
                  </div>
                  <div>
                    <span className="font-medium">User ID:</span> {authInfo.user?.userId}
                  </div>
                  <div>
                    <span className="font-medium">Email Verified:</span> {authInfo.user?.emailConfirmed ? 'Yes' : 'No'}
                  </div>
                  <div>
                    <span className="font-medium">Created At:</span> {authInfo.user?.createdAt ? new Date(authInfo.user.createdAt).toLocaleDateString() : 'N/A'}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 space-x-4">
                <button
                  onClick={handleLogout}
                  className="btn-primary"
                >
                  Sign Out
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="btn-secondary"
                >
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
