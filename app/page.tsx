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
      // Check if there's a return URL from public profile view
      const returnUrl = sessionStorage.getItem('authReturnUrl')
      if (returnUrl) {
        sessionStorage.removeItem('authReturnUrl')
        router.push(returnUrl)
      } else {
        router.push('/dashboard')
      }
    }
  }, [isLoggedIn, router])

  if (isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-yellow-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#0a0a0a]">
      {/* Left Side - Branding & Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#1a1a0a] via-[#0d0d00] to-[#0a0a0a]">
        {/* Subtle grid overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjAzIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40"></div>

        {/* Animated background blobs */}
        <div className="absolute top-20 left-10 w-96 h-96 bg-yellow-500/10 rounded-full mix-blend-screen filter blur-3xl animate-blob"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-yellow-400/8 rounded-full mix-blend-screen filter blur-3xl animate-blob animation-delay-2000"></div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Top - Logo */}
          <div className="flex items-center gap-3">
            <img
              src="/assets/fyphiredarkmode.png"
              alt="FypHire Logo"
              className="w-12 h-12 object-contain"
            />
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-300">
              FypHire
            </span>
          </div>

          {/* Center - Hero text & image */}
          <div className="flex-1 flex flex-col items-center justify-center px-8">
            <h1 className="text-5xl xl:text-6xl font-black text-white leading-tight text-center mb-6">
              Your complete
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400">
                toolkit for growth
              </span>
            </h1>

            {/* Placeholder image area */}
            <div className="w-full max-w-md mt-8 rounded-2xl overflow-hidden border border-yellow-500/10 shadow-2xl shadow-yellow-500/5">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80"
                alt="Team collaboration"
                className="w-full h-64 object-cover"
              />
            </div>

            {/* Tagline */}
            <div className="flex items-center gap-3 mt-8">
              <div className="w-3 h-3 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50 animate-pulse"></div>
              <p className="text-sm tracking-[0.3em] text-gray-400 uppercase font-medium">
                Built for ambition
              </p>
            </div>
          </div>

          {/* Bottom - Trust indicators */}
          <div className="flex items-center gap-6 text-gray-500 text-xs">
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-yellow-500/70" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Secure
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-yellow-500/70" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
              </svg>
              Fast
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-yellow-500/70" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Reliable
            </span>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
        {/* Subtle background gradient */}
        <div className="absolute inset-0 bg-gradient-to-bl from-yellow-500/5 via-transparent to-transparent"></div>

        <div className="relative z-10 w-full max-w-md">
          {/* Mobile logo (shown only on small screens) */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-10">
            <img
              src="/assets/fyphiredarkmode.png"
              alt="FypHire Logo"
              className="w-16 h-16 object-contain"
            />
            <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-300">
              FypHire
            </span>
          </div>

          {/* Login heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">
              Log in to FypHire
            </h2>
            <p className="text-gray-400">
              Your professional journey starts here
            </p>
          </div>

          {/* Auth Form */}
          <AuthForm />

          {/* Divider */}
          <div className="my-8 flex items-center gap-4">
            <div className="flex-1 h-px bg-gray-800"></div>
            <span className="text-xs text-gray-500 uppercase tracking-wider">Features</span>
            <div className="flex-1 h-px bg-gray-800"></div>
          </div>

          {/* Feature cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="group p-4 rounded-xl bg-white/[0.03] border border-gray-800 hover:border-yellow-500/30 transition-all cursor-pointer text-center">
              <div className="w-10 h-10 bg-yellow-500/10 rounded-lg mx-auto mb-2.5 flex items-center justify-center group-hover:bg-yellow-500/20 transition-colors">
                <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-xs text-gray-300 font-medium">Jobs</p>
            </div>
            <div className="group p-4 rounded-xl bg-white/[0.03] border border-gray-800 hover:border-yellow-500/30 transition-all cursor-pointer text-center">
              <div className="w-10 h-10 bg-yellow-500/10 rounded-lg mx-auto mb-2.5 flex items-center justify-center group-hover:bg-yellow-500/20 transition-colors">
                <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-xs text-gray-300 font-medium">Network</p>
            </div>
            <div className="group p-4 rounded-xl bg-white/[0.03] border border-gray-800 hover:border-yellow-500/30 transition-all cursor-pointer text-center">
              <div className="w-10 h-10 bg-yellow-500/10 rounded-lg mx-auto mb-2.5 flex items-center justify-center group-hover:bg-yellow-500/20 transition-colors">
                <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-xs text-gray-300 font-medium">Insights</p>
            </div>
          </div>

          {/* Mobile trust indicators */}
          <div className="mt-8 text-center lg:hidden">
            <p className="text-gray-500 text-xs">Trusted by professionals worldwide</p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  )
}
