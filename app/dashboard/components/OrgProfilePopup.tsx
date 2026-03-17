'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { X, MapPin, Globe, Building2, Users, ExternalLink, Calendar } from 'lucide-react'

interface OrgProfilePopupProps {
  isOpen: boolean
  onClose: () => void
  orgId: string // organizationId (PropelAuth ID)
}

interface OrgData {
  _id: string
  organizationId: string
  name: string
  slug?: string
  profilePicture?: string
  bannerImage?: string
  about?: string
  location?: string
  website?: string
  industry?: string
  companySize?: string
  foundedYear?: number
  createdAt: string
}

export default function OrgProfilePopup({ isOpen, onClose, orgId }: OrgProfilePopupProps) {
  const router = useRouter()
  const [org, setOrg] = useState<OrgData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && orgId) {
      loadOrg()
    }
  }, [isOpen, orgId])

  const loadOrg = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`/api/organizations/${orgId}/profile`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Failed to load organization')
      setOrg(data.organization)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load organization')
    } finally {
      setLoading(false)
    }
  }

  const handleViewFullProfile = () => {
    if (!org) return
    onClose()
    router.push(`/dashboard/organization/${org.organizationId}`)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xl" onClick={onClose} />
      <div className="relative bg-surface-light dark:bg-surface-dark rounded-2xl shadow-2xl border border-border-light/50 dark:border-border-dark/50 w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border-light/50 dark:border-border-dark/50 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-sm">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-text_secondary-light dark:text-text_secondary-dark hover:text-text_primary-light dark:hover:text-text_primary-dark transition-colors text-sm"
          >
            <X size={18} />
            Close
          </button>
          <button
            onClick={handleViewFullProfile}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-all duration-200 font-semibold text-sm shadow-lg shadow-primary/20"
          >
            <ExternalLink size={14} />
            View Profile
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error || !org ? (
            <div className="text-center py-16 px-6">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 size={28} className="text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                Organization Not Found
              </h3>
              <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm">
                {error || 'This organization profile could not be found.'}
              </p>
            </div>
          ) : (
            <div>
              {/* Banner */}
              <div className="relative">
                <div className="h-28 bg-gradient-to-br from-blue-500/30 via-accent/20 to-primary/40 overflow-hidden">
                  {org.bannerImage ? (
                    <img src={org.bannerImage} alt="Banner" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500/30 via-accent/20 to-primary/40" />
                  )}
                </div>

                {/* Logo */}
                <div className="absolute -bottom-10 left-5">
                  <div className="w-20 h-20 bg-surface-light dark:bg-surface-dark rounded-2xl border-4 border-surface-light dark:border-surface-dark shadow-xl overflow-hidden">
                    {org.profilePicture ? (
                      <img src={org.profilePicture} alt={org.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                        <span className="text-2xl font-bold text-white">{org.name.charAt(0).toUpperCase()}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Org badge */}
                <div className="absolute bottom-3 right-4">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-semibold">
                    <Building2 size={10} />
                    Organization
                  </span>
                </div>
              </div>

              {/* Org Info */}
              <div className="px-5 pt-14 pb-5">
                <h2 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-1">
                  {org.name}
                </h2>

                {org.industry && (
                  <p className="text-text_secondary-light dark:text-text_secondary-dark text-sm mb-3">
                    {org.industry}
                  </p>
                )}

                {org.about && (
                  <p className="text-text_primary-light dark:text-text_primary-dark text-sm leading-relaxed mb-4">
                    {org.about}
                  </p>
                )}

                {/* Details row */}
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4">
                  {org.location && (
                    <span className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <MapPin size={13} />
                      {org.location}
                    </span>
                  )}
                  {org.website && (
                    <a
                      href={org.website.startsWith('http') ? org.website : `https://${org.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Globe size={13} />
                      {org.website.replace(/^https?:\/\//, '')}
                    </a>
                  )}
                  {org.companySize && (
                    <span className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <Users size={13} />
                      {org.companySize}
                    </span>
                  )}
                  {org.foundedYear && (
                    <span className="flex items-center gap-1.5 text-sm text-text_secondary-light dark:text-text_secondary-dark">
                      <Calendar size={13} />
                      Founded {org.foundedYear}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
