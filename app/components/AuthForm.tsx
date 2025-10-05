'use client'

import React, { useState } from 'react'
import { useRedirectFunctions } from '@propelauth/react'

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true)
  const { redirectToLoginPage, redirectToSignupPage } = useRedirectFunctions()

  const toggleMode = () => {
    setIsLogin(!isLogin)
  }

  const handleLogin = () => {
    redirectToLoginPage({ postLoginRedirectUrl: '/dashboard' })
  }

  const handleSignup = () => {
    redirectToSignupPage({ postSignupRedirectUrl: '/dashboard' })
  }

  return (
    <div className="bg-white py-8 px-6 shadow-xl rounded-lg sm:px-10">
      <div className="w-full">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {isLogin ? 'Sign in to your account' : 'Create your account'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            <button
              type="button"
              onClick={toggleMode}
              className="ml-1 font-medium text-primary-600 hover:text-primary-500"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>

        <div className="space-y-6">
          {isLogin ? (
            <button 
              onClick={handleLogin}
              className="w-full btn-primary"
            >
              Sign in with Propel Auth
            </button>
          ) : (
            <button 
              onClick={handleSignup}
              className="w-full btn-primary"
            >
              Create account with Propel Auth
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
