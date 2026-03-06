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
    <div className="w-full">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-white mb-2">
          {isLogin ? 'Sign in to your account' : 'Create your account'}
        </h2>
        <p className="text-sm text-gray-300">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}
          <button
            type="button"
            onClick={toggleMode}
            className="ml-1 font-semibold text-yellow-400 hover:text-yellow-300 transition-colors underline-offset-2 hover:underline"
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>

      <div className="space-y-4">
        {isLogin ? (
          <button 
            onClick={handleLogin}
            className="w-full relative group overflow-hidden bg-gradient-to-r from-yellow-500 to-yellow-400 text-black font-bold py-3.5 px-6 rounded-xl shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="relative z-10 flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              Sign in with Propel Auth
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        ) : (
          <button 
            onClick={handleSignup}
            className="w-full relative group overflow-hidden bg-gradient-to-r from-yellow-500 to-yellow-400 text-black font-bold py-3.5 px-6 rounded-xl shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="relative z-10 flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              Create account with Propel Auth
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        )}
      </div>
    </div>
  )
}
