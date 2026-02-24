'use client'

import React, { useState, useEffect } from 'react'
import { Cookie, Shield, X } from 'lucide-react'

const COOKIE_CONSENT_KEY = 'fyphire_cookie_consent'

interface CookiePreferences {
    necessary: boolean
    analytics: boolean
    marketing: boolean
    timestamp: number
}

export default function CookieConsent() {
    const [visible, setVisible] = useState(false)
    const [showDetails, setShowDetails] = useState(false)
    const [preferences, setPreferences] = useState<CookiePreferences>({
        necessary: true,
        analytics: false,
        marketing: false,
        timestamp: 0,
    })

    useEffect(() => {
        // Check if user has already set cookie preferences
        const stored = localStorage.getItem(COOKIE_CONSENT_KEY)
        if (!stored) {
            // Small delay for a smoother entrance
            const timer = setTimeout(() => setVisible(true), 1500)
            return () => clearTimeout(timer)
        }
    }, [])

    const handleAcceptAll = () => {
        const consent: CookiePreferences = {
            necessary: true,
            analytics: true,
            marketing: true,
            timestamp: Date.now(),
        }
        localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent))
        setVisible(false)
    }

    const handleRejectOptional = () => {
        const consent: CookiePreferences = {
            necessary: true,
            analytics: false,
            marketing: false,
            timestamp: Date.now(),
        }
        localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent))
        setVisible(false)
    }

    const handleSavePreferences = () => {
        const consent: CookiePreferences = {
            ...preferences,
            necessary: true, // always required
            timestamp: Date.now(),
        }
        localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(consent))
        setVisible(false)
    }

    if (!visible) return null

    return (
        <div className="fixed bottom-0 left-0 right-0 z-[9999] p-4 md:p-6 animate-slideUp">
            <div className="max-w-2xl mx-auto bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-2xl shadow-2xl shadow-black/20 dark:shadow-black/50 backdrop-blur-xl overflow-hidden">
                {/* Header */}
                <div className="p-5 pb-3">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-primary/10 rounded-xl flex-shrink-0">
                                <Cookie className="text-primary" size={22} />
                            </div>
                            <div>
                                <h3 className="font-bold text-base text-text_primary-light dark:text-text_primary-dark">
                                    Cookie Preferences
                                </h3>
                                <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-0.5">
                                    We use cookies to enhance your experience
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleRejectOptional}
                            className="text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors p-1 rounded-lg hover:bg-background-light dark:hover:bg-background-dark"
                            aria-label="Close cookie banner"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Description */}
                <div className="px-5 pb-3">
                    <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark leading-relaxed">
                        We use cookies and similar technologies to provide the best experience on our website.
                        You can choose which cookies you&apos;d like to allow below.
                    </p>
                </div>

                {/* Expandable Details */}
                {showDetails && (
                    <div className="px-5 pb-3 space-y-3 animate-fadeIn">
                        {/* Necessary */}
                        <div className="flex items-center justify-between p-3 bg-background-light dark:bg-background-dark rounded-xl">
                            <div className="flex items-center gap-3">
                                <Shield size={16} className="text-green-600 dark:text-green-400 flex-shrink-0" />
                                <div>
                                    <p className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                                        Essential Cookies
                                    </p>
                                    <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                        Required for authentication, security, and basic functionality.
                                    </p>
                                </div>
                            </div>
                            <div className="ml-3 flex-shrink-0">
                                <div className="w-10 h-5 bg-green-500 rounded-full relative cursor-not-allowed opacity-70">
                                    <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow" />
                                </div>
                            </div>
                        </div>

                        {/* Analytics */}
                        <div className="flex items-center justify-between p-3 bg-background-light dark:bg-background-dark rounded-xl">
                            <div className="flex items-center gap-3">
                                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                <div>
                                    <p className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                                        Analytics Cookies
                                    </p>
                                    <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                        Help us understand how visitors interact with our website.
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setPreferences(p => ({ ...p, analytics: !p.analytics }))}
                                className="ml-3 flex-shrink-0"
                            >
                                <div className={`w-10 h-5 rounded-full relative transition-colors duration-200 ${preferences.analytics ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${preferences.analytics ? 'right-0.5' : 'left-0.5'}`} />
                                </div>
                            </button>
                        </div>

                        {/* Marketing */}
                        <div className="flex items-center justify-between p-3 bg-background-light dark:bg-background-dark rounded-xl">
                            <div className="flex items-center gap-3">
                                <svg className="w-4 h-4 text-purple-600 dark:text-purple-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                                </svg>
                                <div>
                                    <p className="text-sm font-semibold text-text_primary-light dark:text-text_primary-dark">
                                        Marketing Cookies
                                    </p>
                                    <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                        Used to deliver relevant job and course recommendations.
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setPreferences(p => ({ ...p, marketing: !p.marketing }))}
                                className="ml-3 flex-shrink-0"
                            >
                                <div className={`w-10 h-5 rounded-full relative transition-colors duration-200 ${preferences.marketing ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${preferences.marketing ? 'right-0.5' : 'left-0.5'}`} />
                                </div>
                            </button>
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="p-5 pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <button
                        onClick={() => setShowDetails(!showDetails)}
                        className="text-sm font-medium text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors px-4 py-2.5 rounded-xl hover:bg-background-light dark:hover:bg-background-dark border border-border-light dark:border-border-dark"
                    >
                        {showDetails ? 'Hide Details' : 'Customize'}
                    </button>
                    <div className="flex gap-2 sm:ml-auto">
                        {showDetails ? (
                            <button
                                onClick={handleSavePreferences}
                                className="flex-1 sm:flex-none px-5 py-2.5 bg-primary text-black font-semibold rounded-xl hover:bg-primary/90 transition-all duration-200 text-sm shadow-md shadow-primary/20"
                            >
                                Save Preferences
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={handleRejectOptional}
                                    className="flex-1 sm:flex-none px-4 py-2.5 text-sm font-medium text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors rounded-xl hover:bg-background-light dark:hover:bg-background-dark border border-border-light dark:border-border-dark"
                                >
                                    Reject Optional
                                </button>
                                <button
                                    onClick={handleAcceptAll}
                                    className="flex-1 sm:flex-none px-5 py-2.5 bg-primary text-black font-semibold rounded-xl hover:bg-primary/90 transition-all duration-200 text-sm shadow-md shadow-primary/20"
                                >
                                    Accept All
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
