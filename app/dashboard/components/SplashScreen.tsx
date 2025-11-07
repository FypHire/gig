'use client'

import React, { useEffect, useState } from 'react'

interface SplashScreenProps {
  onComplete: () => void
  videoUrl?: string
  minDuration?: number // Minimum duration in milliseconds
}

export default function SplashScreen({ 
  onComplete, 
  videoUrl = '/assets/logo-animation.mp4',
  minDuration = 2000 
}: SplashScreenProps) {
  const [isVideoEnded, setIsVideoEnded] = useState(false)
  const [minTimeElapsed, setMinTimeElapsed] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    console.log('SplashScreen mounted with video:', videoUrl)
  }, [])

  // Set minimum time elapsed
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimeElapsed(true)
    }, minDuration)

    return () => clearTimeout(timer)
  }, [minDuration])

  // Check if both video ended and minimum time elapsed
  useEffect(() => {
    if (isVideoEnded && minTimeElapsed) {
      // Start fade out animation
      setFadeOut(true)
      // Complete after fade out animation
      const fadeTimer = setTimeout(() => {
        onComplete()
      }, 500) // 500ms fade out duration

      return () => clearTimeout(fadeTimer)
    }
  }, [isVideoEnded, minTimeElapsed, onComplete])

  const handleVideoEnd = () => {
    setIsVideoEnded(true)
  }

  const handleVideoError = () => {
    // If video fails to load, show fallback animation
    console.warn('Video failed to load, using fallback animation')
    setIsVideoEnded(true)
  }

  return (
    <div 
      className={`fixed inset-0 z-[100] bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center transition-opacity duration-500 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Video Container - Full Screen */}
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        <video
          autoPlay
          muted
          playsInline
          onEnded={handleVideoEnd}
          onError={handleVideoError}
          className="max-w-full max-h-full object-contain"
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      </div>
    </div>
  )
}
