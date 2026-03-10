'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, AlertCircle, LogIn, MapPin, Globe, Briefcase, Calendar, Users, Building, ExternalLink } from 'lucide-react'
import { useAuthInfo } from '@propelauth/react'
import { useUserStore } from '../../stores/userStore'

interface OrgData {
  _id: string
  organizationId: string
  name: string
  slug: string
  about?: string
  profilePicture?: string
  bannerImage?: string
  location?: string
  website?: string
  industry?: string
  companySize?: string
  foundedYear?: number
  email?: string
  ownerId?: {
    _id: string
    name: string
    profilePicture?: string
  }
}

export default function PublicOrgPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string
  const authInfo = useAuthInfo()
  const { user: currentUser } = useUserStore()

  const [org, setOrg] = useState<OrgData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchOrg = async () => {
      if (!slug) {
        setError('Organization not found')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch(`/api/organizations/slug/${slug}`)
        const data = await response.json()

        if (!response.ok) {
          setError(data.error || 'Organization not found')
          setLoading(false)
          return
        }

        if (data.success && data.organization) {
          setOrg(data.organization)
        } else {
          setError('Organization not found')
        }
      } catch (err) {
        console.error('Error fetching organization:', err)
        setError('Failed to load organization')
      } finally {
        setLoading(false)
      }
    }

    fetchOrg()
  }, [slug])

  if (loading || authInfo.loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-primary mx-auto mb-4" />
          <p className="text-text_secondary-light dark:text-text_secondary-dark">
            Loading organization...
          </p>
        </div>
      </div>
    )
  }

  if (error || !org) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
            Organization Not Found
          </h2>
          <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
            {error || 'This organization does not exist or has been removed.'}
          </p>
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg shadow-primary/20"
          >
            <ArrowLeft size={18} />
            Go to Home
          </button>
        </div>
      </div>
    )
  }

  const isLoggedIn = authInfo && 'isLoggedIn' in authInfo && authInfo.isLoggedIn

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-lg border-b border-border-light dark:border-border-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()} className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors">
              <ArrowLeft size={20} className="text-text_primary-light dark:text-text_primary-dark" />
            </button>
            <img
              src="/assets/fyphirelightmode.png"
              alt="Fyphire"
              className="h-8 w-auto dark:hidden"
            />
            <img
              src="/assets/fyphiredarkmode.png"
              alt="Fyphire"
              className="h-8 w-auto hidden dark:block"
            />
          </div>

          {!isLoggedIn ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 text-sm font-medium text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 text-sm font-medium bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
              >
                Join Now
              </button>
            </div>
          ) : (
            <button
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 text-sm font-medium bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
            >
              Go to Dashboard
            </button>
          )}
        </div>
      </header>

      {/* Content */}
      <div className="pt-20 pb-24">
        <div className="max-w-4xl mx-auto">
          {/* Banner */}
          <div className="h-48 md:h-64 bg-gradient-to-br from-primary/30 via-accent/20 to-primary/40 rounded-t-xl overflow-hidden relative">
            {org.bannerImage ? (
              <img src={org.bannerImage} alt="Banner" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/40 via-accent/30 to-primary/50 flex items-center justify-center">
                <Building size={64} className="text-white/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
          </div>

          {/* Profile section */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-b-xl border-x border-b border-border-light/50 dark:border-border-dark/50">
            <div className="px-4 md:px-8 relative">
              {/* Profile picture */}
              <div className="absolute -top-16">
                <div className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-surface-light dark:border-surface-dark overflow-hidden bg-gradient-to-br from-primary to-accent shadow-2xl">
                  {org.profilePicture ? (
                    <img src={org.profilePicture} alt={org.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-3xl font-bold">
                      {org.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>

              {/* Name & info */}
              <div className="pt-20 pb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
                  {org.name}
                </h1>

                {org.about && (
                  <p className="text-text_secondary-light dark:text-text_secondary-dark mt-3 leading-relaxed max-w-2xl">
                    {org.about}
                  </p>
                )}

                {/* Meta info */}
                <div className="flex flex-wrap items-center gap-4 mt-4">
                  {org.location && (
                    <div className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <MapPin size={15} className="text-primary" />
                      <span>{org.location}</span>
                    </div>
                  )}
                  {org.website && (
                    <a
                      href={org.website.startsWith('http') ? org.website : `https://${org.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                    >
                      <Globe size={15} />
                      <span>{org.website.replace('https://', '').replace('http://', '')}</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                  {org.industry && (
                    <div className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <Briefcase size={15} className="text-primary" />
                      <span>{org.industry}</span>
                    </div>
                  )}
                  {org.companySize && (
                    <div className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <Users size={15} className="text-primary" />
                      <span>{org.companySize} employees</span>
                    </div>
                  )}
                  {org.foundedYear && (
                    <div className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <Calendar size={15} className="text-primary" />
                      <span>Founded {org.foundedYear}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA for non-logged-in users */}
      {!isLoggedIn && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark shadow-2xl p-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                Interested in {org.name}?
              </p>
              <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                Join FypHire to see more and connect
              </p>
            </div>
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold shadow-lg shadow-primary/20"
            >
              <LogIn size={18} />
              Sign Up Free
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
